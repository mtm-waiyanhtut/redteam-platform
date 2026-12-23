from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_db, require_admin
from app.db.models.core import AuditLog, User

router = APIRouter()


@router.get("/audit-logs", dependencies=[Depends(require_admin)])
def list_audit_logs(limit: int = 50, db: Session = Depends(get_db)) -> list[dict[str, object]]:
    stmt = select(AuditLog).order_by(AuditLog.created_at.desc()).limit(min(max(limit, 1), 200))
    rows = list(db.scalars(stmt).all())
    return [
        {
            "id": r.id,
            "actor_id": r.actor_id,
            "action": r.action,
            "resource_type": r.resource_type,
            "resource_id": r.resource_id,
            "created_at": r.created_at.isoformat(),
        }
        for r in rows
    ]


@router.get("/users", dependencies=[Depends(require_admin)])
def list_users(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    rows = list(db.scalars(select(User).order_by(User.created_at.desc())).all())
    return [
        {
            "id": u.id,
            "email": u.email,
            "role": u.role,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat(),
        }
        for u in rows
    ]