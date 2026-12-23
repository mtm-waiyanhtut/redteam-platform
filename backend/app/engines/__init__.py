from __future__ import annotations

import logging
from dataclasses import dataclass, field
from typing import Any

from app.engines.zap_nuclei.zap.client.factory import ZapConnectionConfig, create_zap_client

logger = logging.getLogger(__name__)


@dataclass
class EngineRegistry:
    engines: dict[str, Any] = field(default_factory=dict)
    zap_client: Any | None = None

    def get(self, name: str) -> Any | None:
        return self.engines.get(name)

    def close(self) -> None:
        for client in {self.zap_client, *self.engines.values()}:
            close_fn = getattr(client, "close", None)
            if callable(close_fn):
                close_fn()
        self.engines.clear()
        self.zap_client = None


def create_engine_registry(settings: Any) -> EngineRegistry:
    registry = EngineRegistry()

    zap_api_key = getattr(settings, "zap_api_key", "") or ""
    zap_base_url = (getattr(settings, "zap_base_url", "") or "").rstrip("/")
    if zap_api_key and zap_base_url:
        config = ZapConnectionConfig(
            api_key=zap_api_key,
            proxies={"http": zap_base_url, "https": zap_base_url},
        )
        registry.zap_client = create_zap_client(config)
        registry.engines["zap_nuclei"] = registry.zap_client
    else:
        logger.warning("ZAP engine not initialized: missing zap_api_key or zap_base_url.")

    return registry