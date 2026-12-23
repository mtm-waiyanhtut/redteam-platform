from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_current_user_claims, get_db
from app.api.schemas.findings import (
    AIAnalysisResponse,
    AITriageRequest,
    FindingResponse,
    FindingStatusUpdateRequest,
)
from app.core.config import get_settings
from app.services.finding_service import FindingService

router = APIRouter()


@router.get(
    "",
    response_model=list[FindingResponse],
    dependencies=[Depends(get_current_user_claims)],
)
def list_findings(
    scan_id: str = Query(min_length=1),
    severity: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
) -> list[FindingResponse]:
    rows = FindingService(db).list_findings(scan_id, severity=severity, status=status_filter)
    return [
        FindingResponse(
            id=r.id,
            scan_id=r.scan_id,
            fingerprint=r.fingerprint,
            source_tool=r.source_tool,
            title=r.title,
            severity=r.severity,
            confidence=r.confidence,
            status=r.status,
            description=r.description,
            remediation=r.remediation,
            created_at=r.created_at,
        )
        for r in rows
    ]


@router.get(
    "/{finding_id}",
    response_model=FindingResponse,
    dependencies=[Depends(get_current_user_claims)],
)
def get_finding(finding_id: str, db: Session = Depends(get_db)) -> FindingResponse:
    r = FindingService(db).get_finding(finding_id)
    return FindingResponse(
        id=r.id,
        scan_id=r.scan_id,
        fingerprint=r.fingerprint,
        source_tool=r.source_tool,
        title=r.title,
        severity=r.severity,
        confidence=r.confidence,
        status=r.status,
        description=r.description,
        remediation=r.remediation,
        created_at=r.created_at,
    )


@router.patch(
    "/{finding_id}/status",
    response_model=FindingResponse,
    dependencies=[Depends(get_current_user_claims)],
)
def update_finding_status(
    finding_id: str,
    payload: FindingStatusUpdateRequest,
    db: Session = Depends(get_db),
) -> FindingResponse:
    r = FindingService(db).update_status(finding_id, payload.status)
    return FindingResponse(
        id=r.id,
        scan_id=r.scan_id,
        fingerprint=r.fingerprint,
        source_tool=r.source_tool,
        title=r.title,
        severity=r.severity,
        confidence=r.confidence,
        status=r.status,
        description=r.description,
        remediation=r.remediation,
        created_at=r.created_at,
    )


@router.post(
    "/{finding_id}/triage",
    response_model=AIAnalysisResponse,
    dependencies=[Depends(get_current_user_claims)],
)
def trigger_ai_triage(
    finding_id: str,
    payload: AITriageRequest,
    db: Session = Depends(get_db),
) -> AIAnalysisResponse:
    settings = get_settings()
    provider = payload.provider or settings.llm_provider
    model = payload.model or settings.llm_model or "default"
    analysis = FindingService(db).record_ai_analysis(
        finding_id,
        provider=provider,
        model=model,
        verdict="needs_review",
        risk_score=None,
        summary="Queued/stub triage record; wire app.ai.provider for live LLM triage.",
    )
    return AIAnalysisResponse(
        id=analysis.id,
        finding_id=analysis.finding_id,
        provider=analysis.provider,
        model=analysis.model,
        verdict=analysis.verdict,
        risk_score=analysis.risk_score,
        summary=analysis.summary,
        created_at=analysis.created_at,
    )