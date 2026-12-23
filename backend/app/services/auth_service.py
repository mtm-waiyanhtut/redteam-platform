from __future__ import annotations

import hashlib
import uuid
from dataclasses import dataclass
from typing import Any

from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.rate_limit import RedisRateLimiter
from app.core.security import create_hs256_token, decode_hs256_token, hash_password, verify_password
from app.db.models.core import User
from app.db.repositories.users import UserRepository
from app.errors.catalog.core import CORE_CONFLICT, CORE_DB_ERROR, CORE_NOT_FOUND
from app.errors.exceptions import AppError
from app.services.audit_service import AuditService


@dataclass(frozen=True)
class AuthTokens:
    access_token: str
    refresh_token: str
    expires_in: int
    refresh_expires_in: int


def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


class AuthService:
    def __init__(
        self,
        db: Session,
        settings: Settings,
        *,
        rate_limiter: RedisRateLimiter | None = None,
    ) -> None:
        self.db = db
        self.users = UserRepository(db)
        self.audit = AuditService(db)
        self.settings = settings
        self.rate_limiter = rate_limiter

    def _check_rate_limit(self, bucket: str, identifier: str, *, limit: int = 10) -> None:
        if self.rate_limiter is None:
            return
        allowed, _ = self.rate_limiter.allow(
            f"auth:{bucket}:{identifier.lower().strip()}",
            limit=limit,
            window_seconds=60,
        )
        if not allowed:
            raise AppError(
                CORE_CONFLICT,
                message="Too many authentication attempts. Try again shortly.",
                details={"bucket": bucket},
            )

    def _redis_client(self) -> Any | None:
        if self.rate_limiter is None or not self.rate_limiter.enabled:
            return None
        return getattr(self.rate_limiter, "_client", None)

    def _issue_tokens(self, user: User) -> AuthTokens:
        access_expires = self.settings.access_token_expire_minutes * 60
        refresh_expires = 60 * 60 * 24 * 7  # 7 days

        access_jti = uuid.uuid4().hex
        refresh_jti = uuid.uuid4().hex

        access_token = create_hs256_token(
            {"sub": user.id, "role": user.role, "type": "access", "jti": access_jti},
            self.settings.jwt_secret,
            access_expires,
        )
        refresh_token = create_hs256_token(
            {"sub": user.id, "role": user.role, "type": "refresh", "jti": refresh_jti},
            self.settings.jwt_secret,
            refresh_expires,
        )

        client = self._redis_client()
        if client is not None:
            client.setex(f"rt:{refresh_jti}", refresh_expires, _token_hash(refresh_token))

        return AuthTokens(
            access_token=access_token,
            refresh_token=refresh_token,
            expires_in=access_expires,
            refresh_expires_in=refresh_expires,
        )

    def register(self, *, email: str, password: str) -> User:
        normalized = email.lower().strip()
        self._check_rate_limit("register", normalized, limit=5)

        if self.users.get_by_email(normalized) is not None:
            raise AppError(CORE_CONFLICT, message="An account with this email already exists.")

        user = self.users.create_user(
            email=normalized,
            password_hash=hash_password(password),
            role="user",
        )
        self.audit.record(
            actor_id=user.id,
            action="auth.register",
            resource_type="user",
            resource_id=user.id,
        )
        return user

    def login(self, *, email: str, password: str, ip: str = "unknown") -> AuthTokens:
        normalized = email.lower().strip()
        self._check_rate_limit("login", f"{normalized}:{ip}", limit=10)

        user = self.users.get_by_email(normalized)
        if user is None or not user.is_active or not verify_password(password, user.password_hash):
            raise AppError(CORE_NOT_FOUND, message="Invalid email or password.")

        tokens = self._issue_tokens(user)
        self.audit.record(
            actor_id=user.id,
            action="auth.login",
            resource_type="user",
            resource_id=user.id,
        )
        return tokens

    def refresh(self, *, refresh_token: str) -> AuthTokens:
        try:
            payload = decode_hs256_token(refresh_token, self.settings.jwt_secret)
        except Exception as exc:
            raise AppError(CORE_NOT_FOUND, message="Invalid or expired refresh token.", cause=exc) from exc

        if payload.get("type") != "refresh":
            raise AppError(CORE_NOT_FOUND, message="Invalid token type.")

        user_id = str(payload.get("sub") or "")
        jti = str(payload.get("jti") or "")
        if not user_id or not jti:
            raise AppError(CORE_NOT_FOUND, message="Malformed refresh token.")

        client = self._redis_client()
        key = f"rt:{jti}"
        if client is not None:
            stored_hash = client.get(key)
            if not stored_hash or stored_hash != _token_hash(refresh_token):
                raise AppError(CORE_NOT_FOUND, message="Refresh token has been revoked.")
            client.delete(key)

        user = self.users.get_by_id(user_id)
        if not user.is_active:
            raise AppError(CORE_NOT_FOUND, message="Account is inactive.")

        return self._issue_tokens(user)

    def logout(self, *, access_claims: dict[str, object], refresh_token: str | None = None) -> None:
        client = self._redis_client()
        actor_id = str(access_claims.get("sub") or "") or None

        access_jti = access_claims.get("jti")
        exp = access_claims.get("exp")
        if client is not None and isinstance(access_jti, str) and isinstance(exp, (int, float)):
            import time

            ttl = max(1, int(exp - time.time()))
            client.setex(f"bl:at:{access_jti}", ttl, "1")

        if refresh_token:
            try:
                rp = decode_hs256_token(refresh_token, self.settings.jwt_secret)
                rjti = rp.get("jti")
                if client is not None and isinstance(rjti, str):
                    client.delete(f"rt:{rjti}")
            except Exception:
                pass

        try:
            self.audit.record(
                actor_id=actor_id,
                action="auth.logout",
                resource_type="user",
                resource_id=actor_id,
            )
        except AppError as exc:
            if exc.code != CORE_DB_ERROR.code:
                raise

    def get_current_user(self, user_id: str) -> User:
        return self.users.get_by_id(user_id)