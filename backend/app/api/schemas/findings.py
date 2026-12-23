from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class FindingResponse(BaseModel):
    id: str
    scan_id: str
    fingerprint: str
    source_tool: str
    title: str
    severity: str
    confidence: str
    status: str
    description: str
    remediation: str
    created_at: datetime


class FindingStatusUpdateRequest(BaseModel):
    status: Literal["open", "triaged", "false_positive", "mitigated", "accepted_risk"]


class AITriageRequest(BaseModel):
    provider: Literal["openai", "anthropic", "openai_compatible"] | None = None
    model: str | None = Field(default=None, max_length=128)


class AIAnalysisResponse(BaseModel):
    id: str
    finding_id: str
    provider: str
    model: str
    verdict: str
    risk_score: float | None
    summary: str
    created_at: datetime