from __future__ import annotations

from ..exceptions import ErrorSpec

CORE_NOT_FOUND = ErrorSpec(
    code="CORE_NOT_FOUND",
    http_status=404,
    category="domain",
    source="db",
    retryable=False,
    message="Requested resource was not found.",
    doc_slug="CORE_NOT_FOUND",
)

CORE_CONFLICT = ErrorSpec(
    code="CORE_CONFLICT",
    http_status=409,
    category="domain",
    source="db",
    retryable=False,
    message="Resource conflicts with an existing record.",
    doc_slug="CORE_CONFLICT",
)

CORE_DB_ERROR = ErrorSpec(
    code="CORE_DB_ERROR",
    http_status=500,
    category="storage",
    source="db",
    retryable=True,
    message="Database operation failed.",
    doc_slug="CORE_DB_ERROR",
)

VALIDATION_SPEC = ErrorSpec(
    code="CORE_VALIDATION_FAILED",
    http_status=422,
    category="validation",
    source="api",
    retryable=False,
    message="Request validation failed.",
    doc_slug="core/validation-failed",
)

HTTP_SPEC = ErrorSpec(
    code="CORE_HTTP_ERROR",
    http_status=500,
    category="http",
    source="api",
    retryable=False,
    message="HTTP request failed.",
    doc_slug="core/http-error",
)

UNHANDLED_SPEC = ErrorSpec(
    code="CORE_INTERNAL_ERROR",
    http_status=500,
    category="internal",
    source="app",
    retryable=False,
    message="An unexpected internal error occurred.",
    doc_slug="core/internal-error",
)

RATE_LIMIT_SPEC = ErrorSpec(
    code="CORE_RATE_LIMITED",
    http_status=429,
    category="rate_limit",
    source="app",
    retryable=True,
    message="Too many requests. Try again shortly.",
    doc_slug="core/rate-limited",
)