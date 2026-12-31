from __future__ import annotations

import hashlib
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from sqlalchemy import delete, select, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.security import create_hs256_token, decode_hs256_token, hash_password, verify_password
from app.db.models.core import AuthRateLimit, RefreshToken, RevokedAccessToken, User
from app.db.repositories.users import UserRepository
from app.errors.catalog.core import CORE_CONFLICT, CORE_DB_ERROR, CORE_NOT_FOUND, RATE_LIMIT_SPEC
from app.errors.exceptions import AppError
from app.services.audit_service import AuditService


@dataclass(frozen=True)
class AuthTokens:
    access_token: str
    refresh_token: str
    expires_in: int
    refresh_expires_in: int


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def is_access_token_revoked(db: Session, jti: str) -> bool:
    now = _utcnow()
    # TODO: Add Redis cache for JTI revocation lookups with short TTL to avoid per-request DB query
    stmt = select(RevokedAccessToken.jti).where(
        RevokedAccessToken.jti == jti,
        RevokedAccessToken.expires_at > now,
    )
    return db.execute(stmt).scalar_one_or_none() is not None


class AuthService:
    def __init__(self, db: Session, settings: Settings) -> None:
        self.db = db
        self.users = UserRepository(db)
        self.audit = AuditService(db)
        self.settings = settings

    def _check_rate_limit(
        self,
        bucket: str,
        identifier: str,
        *,
        limit: int = 10,
        window_seconds: int = 60,
    ) -> None:
        now = _utcnow()
        window_start = now - timedelta(seconds=window_seconds)
        bucket_key = f"auth:{bucket}:{identifier.lower().strip()}"

        # TODO: Consider using Redis INCR for counter-based limiting with less write amplification
        # instead of unconditional DB DELETE + INSERT + COMMIT on every auth attempt.
        # TODO: Add explicit date boundary validation before pruning to avoid
        # broad delete on historical rate limit data that could lose authentication attempt records.

        # Opportunistically prune expired rows for this key so the table stays small.
        self.db.execute(
            delete(AuthRateLimit).where(
                AuthRateLimit.bucket_key == bucket_key,
                AuthRateLimit.window_start <= window_start,
            )
        )

        stmt = (
            insert(AuthRateLimit)
            .values(bucket_key=bucket_key, window_start=now, count=1)
            .on_conflict_do_update(
                index_elements=[AuthRateLimit.bucket_key],
                set_={
                    "count": AuthRateLimit.count + 1,
                },
            )
            .returning(AuthRateLimit.count)
        )
        current_count = self.db.execute(stmt).scalar_one()
        self.db.commit()

        if current_count > limit:
            raise AppError(
                RATE_LIMIT_SPEC,
                message="Too many authentication attempts. Try again shortly.",
                details={"bucket": bucket, "retry_after_seconds": window_seconds},
            )

    def _issue_tokens(self, user: User) -> AuthTokens:
        access_expires = self.settings.access_token_expire_minutes * 60
        refresh_expires = 60 * 60 * 24 * 7  # 7 days

        access_jti = uuid.uuid4().hex
        refresh_jti = uuid.uuid4().hex
        now = _utcnow()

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

        # TODO: Keep refresh token hashes in Redis with JTI-based TTL to avoid
        # the ~1-5ms DB write latency per token issuance.
        self.db.add(
            RefreshToken(
                jti=refresh_jti,
                user_id=user.id,
                token_hash=_token_hash(refresh_token),
                expires_at=now + timedelta(seconds=refresh_expires),
                revoked_at=None,
            )
        )
        self.db.commit()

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
            raise AppError(
                CORE_NOT_FOUND,
                message="Invalid or expired refresh token.",
                cause=exc,
            ) from exc

        if payload.get("type") != "refresh":
            raise AppError(CORE_NOT_FOUND, message="Invalid token type.")

        user_id = str(payload.get("sub") or "")
        jti = str(payload.get("jti") or "")
        if not user_id or not jti:
            raise AppError(CORE_NOT_FOUND, message="Malformed refresh token.")

        now = _utcnow()
        record = self.db.execute(
            select(RefreshToken).where(RefreshToken.jti == jti).with_for_update()
        ).scalar_one_or_none()

        # TODO: Consider replacing with version-column check or optimistic concurrency pattern;
        # caching active refresh JTIs in Redis would avoid lock contention at scale.
        if record is None:
            raise AppError(CORE_NOT_FOUND, message="Refresh token not found.")
        if record.user_id != user_id:
            raise AppError(CORE_NOT_FOUND, message="Refresh token belongs to another user.")
        if record.revoked_at is not None:
            raise AppError(CORE_NOT_FOUND, message="Refresh token has been revoked.")
        if record.expires_at <= now:
            raise AppError(CORE_NOT_FOUND, message="Refresh token has expired.")
        if record.token_hash != _token_hash(refresh_token):
            raise AppError(CORE_NOT_FOUND, message="Refresh token hash mismatch.")

        # Rotate: mark current refresh token as revoked before issuing a new pair.
        # Note: revocation is committed atomically after successful token issuance
        # to prevent user lockout if token generation fails.
        record.revoked_at = now

        user = self.users.get_by_id(user_id)
        if user is None or not user.is_active:
            raise AppError(CORE_NOT_FOUND, message="Account is inactive.")

        try:
            tokens = self._issue_tokens(user)
        except Exception:
            # Rollback revocation if token issuance fails, keeping user unlocked
            record.revoked_at = None
            self.db.commit()
            raise

        self.db.commit()
        return tokens

    def logout(self, *, access_claims: dict[str, object], refresh_token: str | None = None) -> None:
            now = _utcnow()
            actor_id = str(access_claims.get("sub") or "") or None

            access_jti = access_claims.get("jti")
            exp = access_claims.get("exp")
            if isinstance(access_jti, str) and isinstance(exp, (int, float)):
                expires_at = datetime.fromtimestamp(exp, tz=timezone.utc)
                if expires_at > now:
                    stmt = (
                        insert(RevokedAccessToken)
                        .values(
                            jti=access_jti,
                            user_id=actor_id,
                            expires_at=expires_at,
                            revoked_at=now,
                        )
                        .on_conflict_do_nothing(index_elements=[RevokedAccessToken.jti])
                    )
                    self.db.execute(stmt)

            if refresh_token:
                try:
                    rp = decode_hs256_token(refresh_token, self.settings.jwt_secret)
                    rjti = rp.get("jti")
                    if isinstance(rjti, str):
                        self.db.execute(
                            update(RefreshToken)
                            .where(RefreshToken.jti == rjti, RefreshToken.revoked_at.is_(None))
                            .values(revoked_at=now)
                        )
                except Exception:
                    pass

            # Record audit before committing token revocation so that if audit fails,
            # token revocation can be rolled back to avoid inconsistent state.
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
                # If audit is a DB error, still proceed with token revocation commit

            self.db.commit()

    def get_current_user(self, user_id: str) -> User:
        return self.users.get_by_id(user_id)
