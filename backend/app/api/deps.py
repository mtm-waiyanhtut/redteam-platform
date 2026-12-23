from __future__ import annotations

from fastapi import Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.security import decode_hs256_token
from app.db.session import get_db

import logging

logger = logging.getLogger(__name__)


def get_app_settings(request: Request) -> Settings:
    return getattr(request.app.state, "settings", None) or get_settings()


def get_engine_registry(request: Request):
    return getattr(request.app.state, "engine_registry", None)


def get_current_user_claims(
    request: Request,
    authorization: str | None = Header(default=None),
    settings: Settings = Depends(get_app_settings),
) -> dict[str, object]:
    token: str | None = None
    if authorization and authorization.startswith("Bearer "):
        logger.warning("Auth header dots=%s len=%s", authorization.count("."), len(authorization))
        parts = authorization.split(" ", 1)
        logger.warning(
            "Auth debug scheme=%s tail=%s",
            parts[0],
            parts[1][-12:] if len(parts) == 2 else "",
        )
        token = authorization.removeprefix("Bearer ").strip()

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token.",
        )

    try:
        payload = decode_hs256_token(token, settings.jwt_secret)
    except Exception as exc:
        logger.warning("JWT decode failed: %s: %s", type(exc).__name__, exc)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
        ) from exc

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
    "Depends",
    "Session",
    "get_app_settings",
    "get_current_user_claims",
    "get_db",
    "get_engine_registry",
    "require_admin",
]