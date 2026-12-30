from __future__ import annotations

from fastapi import APIRouter

from app.api.schemas.common import HealthResponse

from app.api.v1 import admin, auth, findings, reports, scans, workspaces

api_router = APIRouter()


@api_router.get("/health", response_model=HealthResponse, tags=["Health"])
def health_check() -> HealthResponse:
    return HealthResponse(status="ok")


# Mount v2 routers as you create them:
# from app.api.v1 import admin, auth, findings, integrations, reports, scans, settings, targets, users, webhooks
api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
# api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin"])
api_router.include_router(scans.router, prefix="/scans", tags=["Scans"])
api_router.include_router(findings.router, prefix="/findings", tags=["Findings"])
api_router.include_router(workspaces.router, prefix="/workspaces", tags=["Workspaces"])
# api_router.include_router(integrations.router, prefix="/integrations", tags=["Integrations"])
api_router.include_router(reports.router, prefix="/reports", tags=["Reports"])
# api_router.include_router(webhooks.router, prefix="/webhooks", tags=["Webhooks"])
# api_router.include_router(settings.router, prefix="/settings", tags=["Settings"])
