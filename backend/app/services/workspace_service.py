from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.db.models.core import AuditLog, Target, Workspace


class WorkspaceService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def _record_audit(
        self,
        *,
        actor_id: str | None,
        action: str,
        resource_id: str,
        meta: dict[str, object] | None = None,
    ) -> None:
        self.db.add(
            AuditLog(
                actor_id=actor_id or None,
                action=action,
                resource_type="workspace",
                resource_id=resource_id,
                meta=meta or {},
            )
        )

    def _get_owned_workspace(self, workspace_id: str, actor_id: str, role: str) -> Workspace:
        stmt = (
            select(Workspace)
            .options(joinedload(Workspace.target))
            .where(Workspace.id == workspace_id)
        )
        workspace = self.db.scalar(stmt)
        if workspace is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found.")
        if role != "admin" and workspace.owner_id != actor_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workspace not found.")
        return workspace

    def list_workspaces(self, actor_id: str, role: str) -> list[Workspace]:
        stmt = select(Workspace).options(joinedload(Workspace.target))
        if role != "admin":
            stmt = stmt.where(Workspace.owner_id == actor_id)
        stmt = stmt.order_by(Workspace.created_at.desc())
        return list(self.db.scalars(stmt).unique().all())

    def get_workspace(self, workspace_id: str, actor_id: str, role: str) -> Workspace:
        return self._get_owned_workspace(workspace_id, actor_id, role)

    def create_workspace(
        self,
        *,
        actor_id: str,
        name: str,
        description: str,
        target: dict[str, str] | None,
    ) -> Workspace:
        workspace = Workspace(
            owner_id=actor_id,
            name=name.strip(),
            description=description.strip(),
            status="active",
        )
        self.db.add(workspace)
        self.db.flush()

        if target is not None:
            self.db.add(
                Target(
                    workspace_id=workspace.id,
                    name=target["name"].strip(),
                    base_url=str(target["base_url"]).rstrip("/"),
                    environment=target["environment"],
                    is_verified=False,
                )
            )

        self._record_audit(
            actor_id=actor_id,
            action="workspace.create",
            resource_id=workspace.id,
            meta={"has_target": target is not None},
        )
        self.db.commit()
        return self._get_owned_workspace(workspace.id, actor_id, "admin")

    def update_workspace(
        self,
        *,
        workspace_id: str,
        actor_id: str,
        role: str,
        name: str | None = None,
        description: str | None = None,
        status_value: str | None = None,
    ) -> Workspace:
        workspace = self._get_owned_workspace(workspace_id, actor_id, role)
        changed_fields: list[str] = []

        if name is not None:
            workspace.name = name.strip()
            changed_fields.append("name")
        if description is not None:
            workspace.description = description.strip()
            changed_fields.append("description")
        if status_value is not None:
            workspace.status = status_value
            changed_fields.append("status")

        self._record_audit(
            actor_id=actor_id,
            action="workspace.update",
            resource_id=workspace.id,
            meta={"fields": changed_fields},
        )
        self.db.commit()
        return self._get_owned_workspace(workspace.id, actor_id, "admin")

    def upsert_target(
        self,
        *,
        workspace_id: str,
        actor_id: str,
        role: str,
        name: str,
        base_url: str,
        environment: str,
    ) -> Workspace:
        workspace = self._get_owned_workspace(workspace_id, actor_id, role)
        normalized_url = str(base_url).rstrip("/")

        if workspace.target is None:
            workspace.target = Target(
                workspace_id=workspace.id,
                name=name.strip(),
                base_url=normalized_url,
                environment=environment,
                is_verified=False,
            )
            action = "workspace.target.create"
        else:
            url_changed = workspace.target.base_url != normalized_url
            workspace.target.name = name.strip()
            workspace.target.base_url = normalized_url
            workspace.target.environment = environment
            if url_changed:
                workspace.target.is_verified = False
            action = "workspace.target.update"

        self._record_audit(
            actor_id=actor_id,
            action=action,
            resource_id=workspace.id,
            meta={"environment": environment},
        )
        self.db.commit()
        return self._get_owned_workspace(workspace.id, actor_id, "admin")

    def verify_target(self, *, workspace_id: str, actor_id: str, role: str) -> Workspace:
        workspace = self._get_owned_workspace(workspace_id, actor_id, role)
        if workspace.target is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Workspace has no website target configured.",
            )
        workspace.target.is_verified = True
        self._record_audit(
            actor_id=actor_id,
            action="workspace.target.verify",
            resource_id=workspace.id,
            meta={"target_id": workspace.target.id},
        )
        self.db.commit()
        return self._get_owned_workspace(workspace.id, actor_id, "admin")

    def delete_workspace(self, *, workspace_id: str, actor_id: str, role: str) -> None:
        workspace = self._get_owned_workspace(workspace_id, actor_id, role)
        self._record_audit(
            actor_id=actor_id,
            action="workspace.delete",
            resource_id=workspace.id,
            meta={"name": workspace.name},
        )
        self.db.delete(workspace)
        self.db.commit()