from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user_claims, get_db
from app.api.schemas.workspaces import (
    WorkspaceCreateRequest,
    WorkspaceResponse,
    WorkspaceTargetInput,
    WorkspaceTargetResponse,
    WorkspaceUpdateRequest,
)
from app.services.workspace_service import WorkspaceService

router = APIRouter()


def _to_response(workspace: object) -> WorkspaceResponse:
    target = getattr(workspace, "target", None)
    target_dto = (
        WorkspaceTargetResponse(
            id=target.id,
            workspace_id=target.workspace_id,
            name=target.name,
            base_url=target.base_url,
            environment=target.environment,
            is_verified=target.is_verified,
            created_at=target.created_at,
        )
        if target is not None
        else None
    )
    return WorkspaceResponse(
        id=workspace.id,  # type: ignore[attr-defined]
        owner_id=workspace.owner_id,  # type: ignore[attr-defined]
        name=workspace.name,  # type: ignore[attr-defined]
        description=workspace.description,  # type: ignore[attr-defined]
        status=workspace.status,  # type: ignore[attr-defined]
        target=target_dto,
        created_at=workspace.created_at,  # type: ignore[attr-defined]
        updated_at=workspace.updated_at,  # type: ignore[attr-defined]
    )


@router.get("", response_model=list[WorkspaceResponse])
def list_workspaces(
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
) -> list[WorkspaceResponse]:
    actor_id = str(claims.get("sub") or "")
    role = str(claims.get("role") or "user")
    rows = WorkspaceService(db).list_workspaces(actor_id=actor_id, role=role)
    return [_to_response(w) for w in rows]


@router.post("", response_model=WorkspaceResponse, status_code=status.HTTP_201_CREATED)
def create_workspace(
    payload: WorkspaceCreateRequest,
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
) -> WorkspaceResponse:
    actor_id = str(claims.get("sub") or "")
    target_dict = (
        {
            "name": payload.target.name,
            "base_url": str(payload.target.base_url),
            "environment": payload.target.environment,
        }
        if payload.target is not None
        else None
    )
    workspace = WorkspaceService(db).create_workspace(
        actor_id=actor_id,
        name=payload.name,
        description=payload.description,
        target=target_dict,
    )
    return _to_response(workspace)


@router.get("/{workspace_id}", response_model=WorkspaceResponse)
def get_workspace(
    workspace_id: str,
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
) -> WorkspaceResponse:
    actor_id = str(claims.get("sub") or "")
    role = str(claims.get("role") or "user")
    workspace = WorkspaceService(db).get_workspace(workspace_id=workspace_id, actor_id=actor_id, role=role)
    return _to_response(workspace)


@router.patch("/{workspace_id}", response_model=WorkspaceResponse)
def update_workspace(
    workspace_id: str,
    payload: WorkspaceUpdateRequest,
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
) -> WorkspaceResponse:
    actor_id = str(claims.get("sub") or "")
    role = str(claims.get("role") or "user")
    workspace = WorkspaceService(db).update_workspace(
        workspace_id=workspace_id,
        actor_id=actor_id,
        role=role,
        name=payload.name,
        description=payload.description,
        status_value=payload.status,
    )
    return _to_response(workspace)


@router.put("/{workspace_id}/target", response_model=WorkspaceResponse)
def upsert_workspace_target(
    workspace_id: str,
    payload: WorkspaceTargetInput,
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
) -> WorkspaceResponse:
    actor_id = str(claims.get("sub") or "")
    role = str(claims.get("role") or "user")
    workspace = WorkspaceService(db).upsert_target(
        workspace_id=workspace_id,
        actor_id=actor_id,
        role=role,
        name=payload.name,
        base_url=str(payload.base_url),
        environment=payload.environment,
    )
    return _to_response(workspace)


@router.post("/{workspace_id}/verify", response_model=WorkspaceResponse)
def verify_workspace_target(
    workspace_id: str,
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
) -> WorkspaceResponse:
    actor_id = str(claims.get("sub") or "")
    role = str(claims.get("role") or "user")
    workspace = WorkspaceService(db).verify_target(workspace_id=workspace_id, actor_id=actor_id, role=role)
    return _to_response(workspace)


@router.delete("/{workspace_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_workspace(
    workspace_id: str,
    claims: dict[str, object] = Depends(get_current_user_claims),
    db: Session = Depends(get_db),
) -> None:
    actor_id = str(claims.get("sub") or "")
    role = str(claims.get("role") or "user")
    WorkspaceService(db).delete_workspace(workspace_id=workspace_id, actor_id=actor_id, role=role)
    return None