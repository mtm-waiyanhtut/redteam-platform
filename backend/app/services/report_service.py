from __future__ import annotations

import csv
import io
import json
from pathlib import Path
from typing import Any

from app.db.models.scans import Finding


class ReportService:
    def __init__(self, artifacts_dir: Path) -> None:
        self.artifacts_dir = artifacts_dir
        self.artifacts_dir.mkdir(parents=True, exist_ok=True)

    def render_json(self, scan_id: str, findings: list[Finding]) -> str:
        payload: dict[str, Any] = {
            "scan_id": scan_id,
            "count": len(findings),
            "findings": [
                {
                    "id": f.id,
                    "fingerprint": f.fingerprint,
                    "source_tool": f.source_tool,
                    "title": f.title,
                    "severity": f.severity,
                    "confidence": f.confidence,
                    "status": f.status,
                    "description": f.description,
                    "remediation": f.remediation,
                }
                for f in findings
            ],
        }
        return json.dumps(payload, indent=2)

    def render_csv(self, findings: list[Finding]) -> str:
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(["id", "scan_id", "source_tool", "title", "severity", "confidence", "status"])
        for f in findings:
            writer.writerow([f.id, f.scan_id, f.source_tool, f.title, f.severity, f.confidence, f.status])
        return buf.getvalue()

    def write_artifact(self, scan_id: str, fmt: str, content: str) -> Path:
        out_dir = self.artifacts_dir / scan_id
        out_dir.mkdir(parents=True, exist_ok=True)
        path = out_dir / f"report.{fmt}"
        path.write_text(content, encoding="utf-8")
        return path