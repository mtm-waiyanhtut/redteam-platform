from __future__ import annotations

from typing import Any

from ..catalog.zap import ZAP_DAEMON_ERROR, ZAP_TRANSPORT_FAILED
from ..exceptions import AppError

_MAX_MSG_LEN = 500


def _clip(value: Any) -> str | None:
    if value is None:
        return None
    text = str(value).strip()
    if not text:
        return None
    return text[:_MAX_MSG_LEN]


def translate_zap_exception(exc: BaseException) -> AppError:
    """Translate ZAP communication or client exceptions."""
    upstream: dict[str, Any] = {"exception_type": type(exc).__name__}
    msg = _clip(exc)
    if msg:
        upstream["exception_message"] = msg
    return AppError(ZAP_TRANSPORT_FAILED, upstream=upstream, cause=exc)


def translate_zap_error_payload(payload: dict[str, Any]) -> AppError:
    """Translate an error payload returned by the ZAP API."""
    upstream: dict[str, Any] = {}
    for src, dst in (("code", "zap_code"), ("message", "zap_message"), ("detail", "zap_detail")):
        val = _clip(payload.get(src))
        if val is not None:
            upstream[dst] = val
    return AppError(ZAP_DAEMON_ERROR, upstream=upstream)