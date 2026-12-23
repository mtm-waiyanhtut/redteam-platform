from typing import Any

from app.engines.zap_nuclei.zap.client.factory import call_zap


class ZapOpenApiService:
    def __init__(self, zap):
        self._openapi = zap.openapi

    # ================================================================
    # ACTIONS
    # ================================================================

    def import_file(
        self,
        file: str,
        target: str | None = None,
        context_id: str | None = None,
        user_id: str | None = None,
    ) -> Any:
        return call_zap(
            self._openapi.import_file,
            file=file,
            target=target,
            contextid=context_id,
            userid=user_id,
        )

    def import_url(
        self,
        url: str,
        host_override: str | None = None,
        context_id: str | None = None,
        user_id: str | None = None,
    ) -> Any:
        return call_zap(
            self._openapi.import_url,
            url=url,
            hostoverride=host_override,
            contextid=context_id,
            userid=user_id,
        )