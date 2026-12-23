from __future__ import annotations

from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import Response

from app.core.config import get_settings
from app.core.security import decode_hs256_token


class AuthContextMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        request.state.auth_user_id = None
        request.state.auth_role = None

        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header.removeprefix("Bearer ").strip()
            settings = get_settings()
            try:
                payload = decode_hs256_token(token, settings.jwt_secret)
                request.state.auth_user_id = payload.get("sub")
                request.state.auth_role = payload.get("role")
            except Exception:
                # Let protected route/dependency guards return canonical 401 responses.
                pass

        return await call_next(request)