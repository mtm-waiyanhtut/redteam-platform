from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class TargetCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=128)
    base_url: str = Field(min_length=1, max_length=512)
    environment: Literal["staging", "production"] = "staging"


class TargetResponse(BaseModel):
    id: str
    owner_id: str
    name: str
    base_url: str
    environment: str
    is_verified: bool
    created_at: datetime