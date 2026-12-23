from __future__ import annotations

from fastapi import APIRouter, Cookie, Depends, Header, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_app_settings, get_current_user_claims, get_db
from app.api.schemas.auth import (
    LoginRequest,
    LogoutRequest,
    RefreshRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
from app.core.config import Settings
from app.core.rate_limit import RedisRateLimiter
from app.services.auth_service import AuthService

router = APIRouter()

REFRESH_COOKIE_NAME = "rt_session"


def _build_auth_service(db: Session, settings: Settings) -> AuthService:
    limiter = RedisRateLimiter(
        settings.redis_url,
        enabled=settings.rate_limit_enabled,
    )
    return AuthService(db, settings, rate_limiter=limiter)


def _set_refresh_cookie(response: Response, refresh_token: str, settings: Settings, max_age: int) -> None:
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=settings.app_env == "production",
        samesite="lax",
        max_age=max_age,
        path=f"{settings.api_v1_prefix}/auth",
    )


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> UserResponse:
    service = _build_auth_service(db, settings)
    user = service.register(email=payload.email, password=payload.password)
    return UserResponse(
        id=user.id,
        email=user.email,
        role=user.role,
        is_active=user.is_active,
        created_at=user.created_at,
    )


@router.post("/login", response_model=TokenResponse)
def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> TokenResponse:
    client_ip = request.client.host if request.client else "unknown"
    service = _build_auth_service(db, settings)
    tokens = service.login(email=payload.email, password=payload.password, ip=client_ip)
    _set_refresh_cookie(response, tokens.refresh_token, settings, tokens.refresh_expires_in)
    return TokenResponse(
        access_token=tokens.access_token,
        refresh_token=tokens.refresh_token,
        expires_in=tokens.expires_in,
        refresh_expires_in=tokens.refresh_expires_in,
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh(
    response: Response,
    payload: RefreshRequest | None = None,
    cookie_refresh_token: str | None = Cookie(default=None, alias=REFRESH_COOKIE_NAME),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> TokenResponse:
    token = (payload.refresh_token if payload else None) or cookie_refresh_token
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing refresh token.")

    service = _build_auth_service(db, settings)
    tokens = service.refresh(refresh_token=token)
    _set_refresh_cookie(response, tokens.refresh_token, settings, tokens.refresh_expires_in)
    return TokenResponse(
        access_token=tokens.access_token,
        refresh_token=tokens.refresh_token,
        expires_in=tokens.expires_in,
        refresh_expires_in=tokens.refresh_expires_in,
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    response: Response,
    payload: LogoutRequest | None = None,
    cookie_refresh_token: str | None = Cookie(default=None, alias=REFRESH_COOKIE_NAME),
    authorization: str | None = Header(default=None),
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> None:
    _ = authorization
    refresh_token = (payload.refresh_token if payload else None) or cookie_refresh_token
    service = _build_auth_service(db, settings)
    service.logout(access_claims=claims, refresh_token=refresh_token)
    response.delete_cookie(key=REFRESH_COOKIE_NAME, path=f"{settings.api_v1_prefix}/auth")
    return None


@router.get("/me", response_model=UserResponse)
def me(
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> UserResponse:
    user_id = str(claims.get("sub") or "")
    service = _build_auth_service(db, settings)
    user = service.get_current_user(user_id)
    return UserResponse(
        id=user.id,
        email=user.email,
        role=user.role,
        is_active=user.is_active,
        created_at=user.created_at,
    )