from __future__ import annotations

from ..exceptions import ErrorSpec


ZAP_API_KEY_MISSING = ErrorSpec(
    code="ZAP_API_KEY_MISSING",
    http_status=500,
    category="external_tool",
    source="zap",
    retryable=False,
    message="ZAP API key is required; refusing to run the engine without an API key.",
    doc_slug="ZAP_API_KEY_MISSING",
)


ZAP_DAEMON_ERROR = ErrorSpec(
    code="ZAP_DAEMON_ERROR",
    http_status=502,
    category="external_tool",
    source="zap",
    retryable=True,
    message="ZAP API returned an error response.",
    doc_slug="ZAP_DAEMON_ERROR",
)


ZAP_TRANSPORT_FAILED = ErrorSpec(
    code="ZAP_TRANSPORT_FAILED",
    http_status=502,
    category="external_tool",
    source="zap",
    retryable=True,
    message="Failed to communicate with the ZAP API daemon.",
    doc_slug="ZAP_TRANSPORT_FAILED",
)


ZAP_INVALID_CONTEXT_CONFIG = ErrorSpec(
    code="ZAP_INVALID_CONTEXT_CONFIG",
    http_status=400,
    category="validation",
    source="zap",
    retryable=False,
    message="Invalid ZAP context configuration.",
    doc_slug="ZAP_INVALID_CONTEXT_CONFIG",
)


ZAP_CONFIG_INVALID = ErrorSpec(
    code="ZAP_CONFIG_INVALID",
    http_status=400,
    category="validation",
    source="zap",
    retryable=False,
    message="Invalid ZAP connection configuration.",
    doc_slug="ZAP_CONFIG_INVALID",
)


ZAP_AUTH_FAILED = ErrorSpec(
    code="ZAP_AUTH_FAILED",
    http_status=502,
    category="external_tool",
    source="zap",
    retryable=False,
    message="ZAP API rejected the API key or authentication failed.",
    doc_slug="ZAP_AUTH_FAILED",
)


ZAP_UNAVAILABLE = ErrorSpec(
    code="ZAP_UNAVAILABLE",
    http_status=503,
    category="external_tool",
    source="zap",
    retryable=True,
    message="ZAP daemon is unreachable or failed to start.",
    doc_slug="ZAP_UNAVAILABLE",
)


ZAP_TIMEOUT = ErrorSpec(
    code="ZAP_TIMEOUT",
    http_status=504,
    category="external_tool",
    source="zap",
    retryable=True,
    message="ZAP operation timed out.",
    doc_slug="ZAP_TIMEOUT",
)


ZAP_SCAN_FAILED = ErrorSpec(
    code="ZAP_SCAN_FAILED",
    http_status=502,
    category="external_tool",
    source="zap",
    retryable=False,
    message="ZAP spider or active scan failed.",
    doc_slug="ZAP_SCAN_FAILED",
)


ZAP_UNSUPPORTED_OPERATION = ErrorSpec(
    code="ZAP_UNSUPPORTED_OPERATION",
    http_status=501,
    category="external_tool",
    source="zap",
    retryable=False,
    message="Requested ZAP operation is not supported by this daemon version.",
    doc_slug="ZAP_UNSUPPORTED_OPERATION",
)