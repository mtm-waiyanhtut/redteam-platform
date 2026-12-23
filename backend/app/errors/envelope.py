from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field

from app.errors.docs import build_error_doc_url
from app.errors.exceptions import AppError


class ErrorBody(BaseModel):
    code: str
    category: str
    source: str
    message: str
    retryable: bool
    doc_slug: str
    doc_url: str | None = None
    details: dict[str, Any] = Field(default_factory=dict)
    upstream: dict[str, Any] = Field(default_factory=dict)


class ErrorEnvelope(BaseModel):
    request_id: str | None = None
    error: ErrorBody


def build_error_envelope(
    err: AppError,
    *,
    request_id: str | None = None,
    docs_base_url: str = "https://docs.local/errors",
) -> dict[str, Any]:
    doc_url = build_error_doc_url(err.doc_slug, docs_base_url) if err.doc_slug else None
    envelope = ErrorEnvelope(
        request_id=request_id,
        error=ErrorBody(
            code=err.code,
            category=err.category,
            source=err.source,
            message=err.message,
            retryable=err.retryable,
            doc_slug=err.doc_slug,
            doc_url=doc_url,
            details=err.details,
            upstream=err.upstream,
        ),
    )
    return envelope.model_dump()