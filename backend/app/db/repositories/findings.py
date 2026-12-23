from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db.models.scans import Finding
from app.errors.catalog.core import CORE_DB_ERROR, CORE_NOT_FOUND
from app.errors.exceptions import AppError


class FindingRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_by_scan(
        self,
        scan_id: str,
        *,
        severity: str | None = None,
        status: str | None = None,
    ) -> list[Finding]:
        stmt = select(Finding).where(Finding.scan_id == scan_id)
        if severity:
            stmt = stmt.where(Finding.severity == severity)
        if status:
            stmt = stmt.where(Finding.status == status)
        try:
            return list(self.db.scalars(stmt).all())
        except SQLAlchemyError as exc:
            raise AppError(CORE_DB_ERROR, cause=exc) from exc

    def get_finding(self, finding_id: str) -> Finding:
        try:
            finding = self.db.scalar(select(Finding).where(Finding.id == finding_id))
        except SQLAlchemyError as exc:
            raise AppError(CORE_DB_ERROR, cause=exc) from exc
        if finding is None:
            raise AppError(CORE_NOT_FOUND, details={"finding_id": finding_id})
        return finding

    def update_status(self, finding_id: str, status: str) -> Finding:
        finding = self.get_finding(finding_id)
        finding.status = status
        try:
            self.db.commit()
            self.db.refresh(finding)
            return finding
        except SQLAlchemyError as exc:
            self.db.rollback()
            raise AppError(CORE_DB_ERROR, cause=exc) from exc