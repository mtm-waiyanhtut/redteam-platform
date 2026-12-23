from __future__ import annotations

from urllib.parse import urlparse

from sqlalchemy.orm import Session

from app.db.models.core import Target
from app.db.repositories.targets import TargetRepository
from app.errors.catalog.core import CORE_CONFLICT
from app.errors.exceptions import AppError


class TargetService:
    def __init__(self, db: Session) -> None:
        self.repo = TargetRepository(db)

    def create_target(
        self,
        *,
        owner_id: str,
        name: str,
        base_url: str,
        environment: str,
    ) -> Target:
        parsed = urlparse(base_url.strip())
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise AppError(
                CORE_CONFLICT,
                message="Target base_url must be a valid http or https URL.",
                details={"base_url": base_url},
            )
        return self.repo.create(
            owner_id=owner_id,
            name=name,
            base_url=base_url,
            environment=environment,
        )

    def list_targets(self, owner_id: str) -> list[Target]:
        return self.repo.list_by_owner(owner_id)

    def get_target(self, target_id: str) -> Target:
        return self.repo.get(target_id)

    def verify_target(self, target_id: str) -> Target:
        return self.repo.mark_verified(target_id)