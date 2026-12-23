from __future__ import annotations

from dataclasses import dataclass

from app.errors.catalog.core import CORE_CONFLICT
from app.errors.exceptions import AppError


@dataclass(frozen=True)
class ScanPolicyDecision:
    allowed: bool
    effective_profile: str
    reason: str


class PolicyService:
    """Enforces passive-by-default production safety and active-scan approval."""

    def evaluate_scan(
        self,
        *,
        environment: str,
        requested_profile: str,
        active_approved: bool,
    ) -> ScanPolicyDecision:
        env = environment.lower().strip()
        profile = requested_profile.lower().strip()

        if profile == "passive":
            return ScanPolicyDecision(True, "passive", "Passive profile allowed.")

        if env == "production" and not active_approved:
            raise AppError(
                CORE_CONFLICT,
                message="Active scans on production targets require explicit approval.",
                details={"environment": env, "profile": profile},
            )

        return ScanPolicyDecision(True, profile, "Active profile approved.")