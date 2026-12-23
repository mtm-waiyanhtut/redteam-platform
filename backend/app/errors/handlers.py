from __future__ import annotations

import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.errors.envelope import build_error_envelope
from app.errors.exceptions import AppError, ErrorSpec
from app.errors.catalog.core import HTTP_SPEC, UNHANDLED_SPEC, VALIDATION_SPEC

logger = logging.getLogger(__name__)

def _request_id(request: Request) -> str | None:
    return getattr(request.state, "request_id", None) or request.headers.get("x-request-id")


def _docs_base_url(request: Request) -> str:
    settings = getattr(request.app.state, "settings", None)
    return getattr(settings, "error_docs_base_url", "https://docs.local/errors")


def _error_response(request: Request, exc: AppError, *, status_code: int) -> JSONResponse:
    request_id = _request_id(request)
    payload = build_error_envelope(
        exc,
        request_id=request_id,
        docs_base_url=_docs_base_url(request),
    )
    headers = {"X-Request-ID": request_id} if request_id else None
    return JSONResponse(status_code=status_code, content=payload, headers=headers)


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def handle_app_error(request: Request, exc: AppError) -> JSONResponse:
        if exc.http_status >= 500:
            logger.error("AppError %s: %s", exc.spec.code, exc, exc_info=exc.__cause__)
        return _error_response(request, exc, status_code=exc.http_status)

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(request: Request, exc: RequestValidationError) -> JSONResponse:
        errors: list[dict[str, Any]] = [
            {
                "loc": list(item.get("loc", ())),
                "msg": item.get("msg", "Invalid value"),
                "type": item.get("type", "value_error"),
            }
            for item in exc.errors()
        ]
        app_err = AppError(VALIDATION_SPEC, details={"errors": errors}, cause=exc)
        return _error_response(request, app_err, status_code=app_err.http_status)

    @app.exception_handler(StarletteHTTPException)
    async def handle_http_exception(request: Request, exc: StarletteHTTPException) -> JSONResponse:
        is_server_error = exc.status_code >= 500
        message = HTTP_SPEC.message if is_server_error else (str(exc.detail) if exc.detail else HTTP_SPEC.message)
        spec = ErrorSpec(
            code=HTTP_SPEC.code,
            http_status=exc.status_code,
            category=HTTP_SPEC.category,
            source=HTTP_SPEC.source,
            retryable=exc.status_code in {429, 502, 503, 504} or is_server_error,
            message=message,
            doc_slug=HTTP_SPEC.doc_slug,
        )
        if is_server_error:
            logger.error("HTTPException %s: %s", exc.status_code, exc.detail)
        return _error_response(request, AppError(spec, cause=exc), status_code=exc.status_code)

    @app.exception_handler(Exception)
    async def handle_unhandled_exception(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled exception on %s %s", request.method, request.url.path)
        app_err = AppError(UNHANDLED_SPEC, cause=exc)
        return _error_response(request, app_err, status_code=app_err.http_status)