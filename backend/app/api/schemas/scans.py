from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class ScanCreateRequest(BaseModel):
    target_id: str = Field(min_length=1, max_length=64)
    engine: Literal["zap_nuclei", "native_python"] = "zap_nuclei"
    profile: Literal["passive", "active"] = "passive"
    environment: Literal["staging", "production"] = "staging"
    active_approved: bool = False


class ScanResponse(BaseModel):
    id: str
    target_id: str
    engine: str
    profile: str
    active_approved: bool
    status: str
    created_at: datetime


class ScanLaunchResponse(BaseModel):
    scan: ScanResponse
    job_id: str
    job_status: str