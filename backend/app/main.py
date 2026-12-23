from __future__ import annotations

from contextlib import asynccontextmanager
from typing import Protocol, runtime_checkable

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import Settings, get_settings
from app.db.session import engine
from app.engines import create_engine_registry
from app.errors.handlers import register_exception_handlers


@runtime_checkable
class ClosableRegistry(Protocol):
    async def aclose(self) -> None: ...


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings: Settings = app.state.settings
    registry = create_engine_registry(settings)
    app.state.engine_registry = registry

    try:
        yield
    finally:
        if isinstance(registry, ClosableRegistry):
            await registry.aclose()
        elif (close_fn := getattr(registry, "close", None)) and callable(close_fn):
            close_fn()
        engine.dispose()


def create_app(settings: Settings | None = None) -> FastAPI:
    resolved_settings = settings or get_settings()

    app = FastAPI(
        title=resolved_settings.app_name,
        debug=resolved_settings.debug,
        lifespan=lifespan,
    )
    app.state.settings = resolved_settings

    app.add_middleware(
        CORSMiddleware,
        allow_origins=resolved_settings.cors_origins,
        allow_credentials=True,
        allow_methods=resolved_settings.cors_allow_methods,
        allow_headers=resolved_settings.cors_allow_headers,
    )

    register_exception_handlers(app)
    app.include_router(api_router, prefix=resolved_settings.api_v1_prefix)

    return app


app = create_app()