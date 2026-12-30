from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, HttpUrl

EnvironmentType = Literal["staging", "production"]
WorkspaceStatusType = Literal["active", "archived"]


class WorkspaceTargetInput(BaseModel):
    name: str = Field(..., min_length=1, max_length=128)
    base_url: HttpUrl
    environment: EnvironmentType = "staging"


class WorkspaceTargetResponse(BaseModel):
    id: str
    workspace_id: str
    name: str
    base_url: str
    environment: str
    is_verified: bool
    created_at: datetime


class WorkspaceCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=128)
    description: str = Field(default="", max_length=2000)
    target: WorkspaceTargetInput | None = None


class WorkspaceUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=128)
    description: str | None = Field(default=None, max_length=2000)
    status: WorkspaceStatusType | None = None


class WorkspaceResponse(BaseModel):
    id: str
    owner_id: str
    name: str
    description: str
    status: str
    target: WorkspaceTargetResponse | None = None
    created_at: datetime
    updated_at: datetime