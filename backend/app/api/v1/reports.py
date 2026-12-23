from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.api.deps import get_app_settings, get_current_user_claims, get_db
from app.core.config import Settings
from app.services.finding_service import FindingService
from app.services.report_service import ReportService

router = APIRouter()


@router.get(
    "/export",
    dependencies=[Depends(get_current_user_claims)],
)
def export_report(
    scan_id: str = Query(min_length=1),
    fmt: str = Query(default="json", pattern="^(json|csv)$"),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_app_settings),
) -> Response:
    findings = FindingService(db).list_findings(scan_id)
    reporter = ReportService(settings.artifacts_dir)

    if fmt == "csv":
        content = reporter.render_csv(findings)
        reporter.write_artifact(scan_id, "csv", content)
        return Response(
            content=content,
            media_type="text/csv; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="scan-{scan_id}.csv"'},
        )

    content = reporter.render_json(scan_id, findings)
    reporter.write_artifact(scan_id, "json", content)
    return Response(
        content=content,
        media_type="application/json; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="scan-{scan_id}.json"'},
    )