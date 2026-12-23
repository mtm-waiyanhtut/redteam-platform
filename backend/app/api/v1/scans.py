from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user_claims, get_db
from app.api.schemas.scans import ScanCreateRequest, ScanLaunchResponse, ScanResponse
from app.services.scan_service import ScanService

router = APIRouter()


@router.post(
    "",
    response_model=ScanLaunchResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(get_current_user_claims)],
)
def create_scan(
    payload: ScanCreateRequest,
    db: Session = Depends(get_db),
) -> ScanLaunchResponse:
    service = ScanService(db)
    result = service.create_and_queue_scan(
        target_id=payload.target_id,
        engine=payload.engine,
        profile=payload.profile,
        environment=payload.environment,
        active_approved=payload.active_approved,
    )
    scan = result["scan"]
    job = result["job"]
    return ScanLaunchResponse(
        scan=ScanResponse(
            id=scan.id,
            target_id=scan.target_id,
            engine=scan.engine,
            profile=scan.profile,
            active_approved=scan.active_approved,
            status=scan.status,
            created_at=scan.created_at,
        ),
        job_id=job.id,
        job_status=job.status,
    )


@router.get(
    "/{scan_id}",
    response_model=ScanResponse,
    dependencies=[Depends(get_current_user_claims)],
)
def get_scan(scan_id: str, db: Session = Depends(get_db)) -> ScanResponse:
    scan = ScanService(db).get_scan(scan_id)
    return ScanResponse(
        id=scan.id,
        target_id=scan.target_id,
        engine=scan.engine,
        profile=scan.profile,
        active_approved=scan.active_approved,
        status=scan.status,
        created_at=scan.created_at,
    )


@router.post(
    "/{scan_id}/cancel",
    response_model=ScanResponse,
    dependencies=[Depends(get_current_user_claims)],
)
def cancel_scan(scan_id: str, db: Session = Depends(get_db)) -> ScanResponse:
    scan = ScanService(db).cancel_scan(scan_id)
    return ScanResponse(
        id=scan.id,
        target_id=scan.target_id,
        engine=scan.engine,
        profile=scan.profile,
        active_approved=scan.active_approved,
        status=scan.status,
        created_at=scan.created_at,
    )