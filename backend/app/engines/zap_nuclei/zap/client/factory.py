from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Callable

from zapv2 import ZAPv2

from app.errors.catalog.zap import ZAP_API_KEY_MISSING, ZAP_CONFIG_INVALID
from app.errors.exceptions import AppError
from app.errors.translators.zap import (
    translate_zap_error_payload,
    translate_zap_exception,
)


def require_api_key(api_key: str | None) -> str:
    """Validate and normalize a non-empty ZAP API key."""
    if not isinstance(api_key, str) or not api_key.strip():
        raise AppError(ZAP_API_KEY_MISSING)
    return api_key.strip()


@dataclass(frozen=True)
class ZapConnectionConfig:
    api_key: str
    proxies: dict[str, str]

    def __post_init__(self) -> None:
        normalized_key = require_api_key(self.api_key)
        object.__setattr__(self, "api_key", normalized_key)
        if not self.proxies or not any(isinstance(v, str) and v.strip() for v in self.proxies.values()):
            raise AppError(
                ZAP_CONFIG_INVALID,
                message="ZAP proxies configuration must contain at least one valid URL.",
            )


def create_zap_client(config: ZapConnectionConfig) -> ZAPv2:
    """Create a ZAPv2 client with mandatory API authentication."""
    return ZAPv2(apikey=config.api_key, proxies=config.proxies)


def _is_zap_error_payload(result: Any) -> bool:
    """Identify standard ZAP API error response dictionaries."""
    if not isinstance(result, dict):
        return False
    if set(result.keys()) - {"code", "message", "type"}:
        return False
    return (
        "code" in result
        and isinstance(result.get("message"), str)
        and bool(result["message"].strip())
    )


def _exec_zap(operation: Callable[[], Any]) -> Any:
    try:
        result = operation()
    except AppError:
        raise
    except Exception as exc:
        raise translate_zap_exception(exc) from exc

    if _is_zap_error_payload(result):
        raise translate_zap_error_payload(result)
    return result


def call_zap(fn: Callable[..., Any], *args: Any, **kwargs: Any) -> Any:
    """Execute a ZAP API method through a centralized error boundary."""
    return _exec_zap(lambda: fn(*args, **kwargs))


def get_zap_property(obj: Any, property_name: str) -> Any:
    """Retrieve a ZAP client property through the centralized error boundary."""
    return _exec_zap(lambda: getattr(obj, property_name))