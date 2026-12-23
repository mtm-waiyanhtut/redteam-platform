from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.db.models.core import Target
from app.errors.catalog.core import CORE_CONFLICT, CORE_DB_ERROR, CORE_NOT_FOUND
from app.errors.exceptions import AppError


class TargetRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(
        self,
        *,
        owner_id: str,
        name: str,
        base_url: str,
        environment: str,
    ) -> Target:
        target = Target(
            owner_id=owner_id,
            name=name.strip(),
            base_url=base_url.strip(),
            environment=environment,
            is_verified=False,
        )
        try:
            self.db.add(target)
            self.db.commit()
            self.db.refresh(target)
            return target
        except IntegrityError as exc:
            self.db.rollback()
            raise AppError(CORE_CONFLICT, details={"base_url": base_url}, cause=exc) from exc
        except SQLAlchemyError as exc:
            self.db.rollback()
            raise AppError(CORE_DB_ERROR, cause=exc) from exc

    def list_by_owner(self, owner_id: str) -> list[Target]:
        try:
            stmt = select(Target).where(Target.owner_id == owner_id).order_by(Target.created_at.desc())
            return list(self.db.scalars(stmt).all())
        except SQLAlchemyError as exc:
            raise AppError(CORE_DB_ERROR, cause=exc) from exc

    def get(self, target_id: str) -> Target:
        try:
            target = self.db.scalar(select(Target).where(Target.id == target_id))
        except SQLAlchemyError as exc:
            raise AppError(CORE_DB_ERROR, cause=exc) from exc
        if target is None:
            raise AppError(CORE_NOT_FOUND, details={"target_id": target_id})
        return target

    def mark_verified(self, target_id: str) -> Target:
        target = self.get(target_id)
        target.is_verified = True
        try:
            self.db.commit()
            self.db.refresh(target)
            return target
        except SQLAlchemyError as exc:
            self.db.rollback()
            raise AppError(CORE_DB_ERROR, cause=exc) from exc