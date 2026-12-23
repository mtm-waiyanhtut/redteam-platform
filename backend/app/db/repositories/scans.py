from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.db.models.scans import Finding, Scan, ScanJob
from app.errors.catalog.core import CORE_CONFLICT, CORE_DB_ERROR, CORE_NOT_FOUND
from app.errors.exceptions import AppError


class ScanRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create_scan(
        self,
        *,
        target_id: str,
        engine: str,
        profile: str,
        active_approved: bool = False,
    ) -> Scan:
        scan = Scan(
            target_id=target_id,
            engine=engine,
            profile=profile,
            active_approved=active_approved,
            status="pending",
        )
        try:
            self.db.add(scan)
            self.db.commit()
            self.db.refresh(scan)
            return scan
        except IntegrityError as exc:
            self.db.rollback()
            raise AppError(CORE_CONFLICT, details={"target_id": target_id}, cause=exc) from exc
        except SQLAlchemyError as exc:
            self.db.rollback()
            raise AppError(CORE_DB_ERROR, cause=exc) from exc

    def get_scan(self, scan_id: str) -> Scan:
        try:
            scan = self.db.scalar(select(Scan).where(Scan.id == scan_id))
        except SQLAlchemyError as exc:
            raise AppError(CORE_DB_ERROR, cause=exc) from exc
        if scan is None:
            raise AppError(CORE_NOT_FOUND, details={"scan_id": scan_id})
        return scan

    def set_status(self, scan_id: str, status: str) -> Scan:
        scan = self.get_scan(scan_id)
        scan.status = status
        try:
            self.db.commit()
            self.db.refresh(scan)
            return scan
        except SQLAlchemyError as exc:
            self.db.rollback()
            raise AppError(CORE_DB_ERROR, cause=exc) from exc

    def create_job(self, *, scan_id: str, celery_task_id: str | None = None) -> ScanJob:
        job = ScanJob(scan_id=scan_id, celery_task_id=celery_task_id, status="queued")
        try:
            self.db.add(job)
            self.db.commit()
            self.db.refresh(job)
            return job
        except SQLAlchemyError as exc:
            self.db.rollback()
            raise AppError(CORE_DB_ERROR, cause=exc) from exc