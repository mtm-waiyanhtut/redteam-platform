from __future__ import annotations

import logging

from fastapi import Cookie, Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.security import decode_hs256_token
from app.db.session import get_db
from app.services.auth_service import is_access_token_revoked

logger = logging.getLogger(__name__)

ACCESS_COOKIE_NAME = "rt_access"


def get_app_settings(request: Request) -> Settings:
    return getattr(request.app.state, "settings", None) or get_settings()


def get_engine_registry(request: Request):
    return getattr(request.app.state, "engine_registry", None)


def get_current_user_claims(
    request: Request,
    authorization: str | None = Header(default=None),
    cookie_access_token: str | None = Cookie(default=None, alias=ACCESS_COOKIE_NAME),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> dict[str, object]:
    token: str | None = None
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
    elif cookie_access_token:
        token = cookie_access_token.strip()

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token.",
        )

    try:
        payload = decode_hs256_token(token, settings.jwt_secret)
    except Exception as exc:
        logger.warning("JWT decode failed: %s: %s", type(exc).__name__, exc)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
        ) from exc

    if payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type.",
        )

    jti = payload.get("jti")
    if isinstance(jti, str) and is_access_token_revoked(db, jti):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has been revoked.",
        )

    request.state.auth_user_id = payload.get("sub")
    request.state.auth_role = payload.get("role")
    return payload


def require_admin(claims: dict[str, object] = Depends(get_current_user_claims)) -> dict[str, object]:
    if claims.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required.",
        )
    return claims


__all__ = [
    "ACCESS_COOKIE_NAME",
    "Depends",
    "Session",
    "get_app_settings",
    "get_current_user_claims",
    "get_db",
    "get_engine_registry",
    "require_admin",
]
