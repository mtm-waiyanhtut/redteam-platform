from __future__ import annotations

from typing import Any

from sqlalchemy.orm import Session

from app.db.repositories.scans import ScanRepository
from app.services.policy_service import PolicyService


class ScanService:
    def __init__(self, db: Session, policy_service: PolicyService | None = None) -> None:
        self.repo = ScanRepository(db)
        self.policy = policy_service or PolicyService()

    def create_and_queue_scan(
        self,
        *,
        target_id: str,
        engine: str,
        profile: str,
        environment: str,
        active_approved: bool,
        dispatcher: Any | None = None,
    ) -> dict[str, Any]:
        decision = self.policy.evaluate_scan(
            environment=environment,
            requested_profile=profile,
            active_approved=active_approved,
        )

        scan = self.repo.create_scan(
            target_id=target_id,
            engine=engine,
            profile=decision.effective_profile,
            active_approved=active_approved,
        )
        job = self.repo.create_job(scan_id=scan.id, celery_task_id=None)

        celery_task_id: str | None = None
        if dispatcher is not None:
            async_result = dispatcher(scan.id, job.id)
            celery_task_id = getattr(async_result, "id", None)
            if celery_task_id:
                job.celery_task_id = celery_task_id
                self.repo.db.commit()
                self.repo.db.refresh(job)

        return {"scan": scan, "job": job}

    def get_scan(self, scan_id: str):
        return self.repo.get_scan(scan_id)

    def cancel_scan(self, scan_id: str):
        return self.repo.set_status(scan_id, "cancelled")