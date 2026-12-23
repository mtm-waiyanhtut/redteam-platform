from __future__ import annotations

import hashlib
from typing import Any

from sqlalchemy.orm import Session

from app.db.models.scans import AIAnalysis, Finding
from app.db.repositories.findings import FindingRepository


def compute_finding_fingerprint(
    *,
    source_tool: str,
    title: str,
    target_key: str,
) -> str:
    raw = f"{source_tool.strip().lower()}|{title.strip().lower()}|{target_key.strip().lower()}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


class FindingService:
    def __init__(self, db: Session) -> None:
        self.repo = FindingRepository(db)

    def list_findings(
        self,
        scan_id: str,
        *,
        severity: str | None = None,
        status: str | None = None,
    ) -> list[Finding]:
        return self.repo.list_by_scan(scan_id, severity=severity, status=status)

    def get_finding(self, finding_id: str) -> Finding:
        return self.repo.get_finding(finding_id)

    def update_status(self, finding_id: str, status: str) -> Finding:
        return self.repo.update_status(finding_id, status)

    def record_ai_analysis(
        self,
        finding_id: str,
        *,
        provider: str,
        model: str,
        verdict: str,
        risk_score: float | None,
        summary: str,
    ) -> AIAnalysis:
        self.repo.get_finding(finding_id)
        analysis = AIAnalysis(
            finding_id=finding_id,
            provider=provider,
            model=model,
            verdict=verdict,
            risk_score=risk_score,
            summary=summary,
        )
        self.repo.db.add(analysis)
        self.repo.db.commit()
        self.repo.db.refresh(analysis)
        return analysis

    def merge_raw_findings(self, raw_items: list[dict[str, Any]]) -> list[dict[str, Any]]:
        deduped: dict[str, dict[str, Any]] = {}
        for item in raw_items:
            fp = item.get("fingerprint") or compute_finding_fingerprint(
                source_tool=str(item.get("source_tool", "unknown")),
                title=str(item.get("title", "untitled")),
                target_key=str(item.get("target_key", "")),
            )
            if fp not in deduped:
                deduped[fp] = {**item, "fingerprint": fp}
        return list(deduped.values())