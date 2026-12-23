from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user_claims, get_db
from app.api.schemas.targets import TargetCreateRequest, TargetResponse
from app.services.target_service import TargetService

router = APIRouter()


@router.post(
    "",
    response_model=TargetResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_target(
    payload: TargetCreateRequest,
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
) -> TargetResponse:
    owner_id = str(claims.get("sub") or "")
    target = TargetService(db).create_target(
        owner_id=owner_id,
        name=payload.name,
        base_url=payload.base_url,
        environment=payload.environment,
    )
    return TargetResponse(
        id=target.id,
        owner_id=target.owner_id,
        name=target.name,
        base_url=target.base_url,
        environment=target.environment,
        is_verified=target.is_verified,
        created_at=target.created_at,
    )


@router.get("", response_model=list[TargetResponse])
def list_targets(
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
) -> list[TargetResponse]:
    owner_id = str(claims.get("sub") or "")
    rows = TargetService(db).list_targets(owner_id)
    return [
        TargetResponse(
            id=t.id,
            owner_id=t.owner_id,
            name=t.name,
            base_url=t.base_url,
            environment=t.environment,
            is_verified=t.is_verified,
            created_at=t.created_at,
        )
        for t in rows
    ]


@router.post("/{target_id}/verify", response_model=TargetResponse)
def verify_target(
    target_id: str,
    _claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
) -> TargetResponse:
    target = TargetService(db).verify_target(target_id)
    return TargetResponse(
        id=target.id,
        owner_id=target.owner_id,
        name=target.name,
        base_url=target.base_url,
        environment=target.environment,
        is_verified=target.is_verified,
        created_at=target.created_at,
    )