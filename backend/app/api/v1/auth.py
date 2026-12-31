from __future__ import annotations

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.api.deps import (
    ACCESS_COOKIE_NAME,
    get_app_settings,
    get_current_user_claims,
    get_db,
)
from app.api.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
from app.core.config import Settings
from app.services.auth_service import AuthService

router = APIRouter()

REFRESH_COOKIE_NAME = "rt_session"


def _set_auth_cookies(
    response: Response,
    access_token: str,
    refresh_token: str,
    settings: Settings,
    access_max_age: int,
    refresh_max_age: int,
) -> None:
    is_prod = settings.app_env == "production"
    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_token,
        httponly=True,
        secure=is_prod,
        samesite="lax",
        max_age=access_max_age,
        path="/",
    )
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=is_prod,
        samesite="lax",
        max_age=refresh_max_age,
        path=f"{settings.api_v1_prefix}/auth",
    )


def _clear_auth_cookies(response: Response, settings: Settings) -> None:
    response.delete_cookie(key=ACCESS_COOKIE_NAME, path="/")
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path=f"{settings.api_v1_prefix}/auth",
    )


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> UserResponse:
    service = AuthService(db, settings)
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
    service = AuthService(db, settings)
    tokens = service.login(email=payload.email, password=payload.password, ip=client_ip)
    _set_auth_cookies(
        response=response,
        access_token=tokens.access_token,
        refresh_token=tokens.refresh_token,
        settings=settings,
        access_max_age=tokens.expires_in,
        refresh_max_age=tokens.refresh_expires_in,
    )
    return TokenResponse(
        access_token=tokens.access_token,
        refresh_token=tokens.refresh_token,
        expires_in=tokens.expires_in,
        refresh_expires_in=tokens.refresh_expires_in,
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh(
    response: Response,
    cookie_refresh_token: str | None = Cookie(default=None, alias=REFRESH_COOKIE_NAME),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> TokenResponse:
    if not cookie_refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing refresh token.",
        )

    service = AuthService(db, settings)
    tokens = service.refresh(refresh_token=cookie_refresh_token)
    _set_auth_cookies(
        response=response,
        access_token=tokens.access_token,
        refresh_token=tokens.refresh_token,
        settings=settings,
        access_max_age=tokens.expires_in,
        refresh_max_age=tokens.refresh_expires_in,
    )
    return TokenResponse(
        access_token=tokens.access_token,
        expires_in=tokens.expires_in,
        refresh_expires_in=tokens.refresh_expires_in,
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    response: Response,
    cookie_refresh_token: str | None = Cookie(default=None, alias=REFRESH_COOKIE_NAME),
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> None:
    service = AuthService(db, settings)
    service.logout(access_claims=claims, refresh_token=cookie_refresh_token)
    _clear_auth_cookies(response, settings)
    return None


@router.get("/me", response_model=UserResponse)
def me(
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> UserResponse:
    user_id = str(claims.get("sub") or "")
    service = AuthService(db, settings)
    user = service.get_current_user(user_id)
    return UserResponse(
        id=user.id,
        email=user.email,
        role=user.role,
        is_active=user.is_active,
        created_at=user.created_at,
    )