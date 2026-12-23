from typing import Any

from app.engines.zap_nuclei.zap.client.factory import (
    call_zap,
    get_zap_property,
)


class ZapReplacerService:
    def __init__(self, zap):
        self._replacer = zap.replacer

    # ================================================================
    # ACTIONS
    # ================================================================

    def add_rule(
        self,
        description: str,
        enabled: bool,
        match_type: str,
        match_regex: bool,
        match_string: str,
        replacement: str | None = None,
        initiators: str | None = None,
        url: str | None = None,
        method: str | None = None,
    ) -> Any:
        return call_zap(
            self._replacer.add_rule,
            description=description,
            enabled=enabled,
            matchtype=match_type,
            matchregex=match_regex,
            matchstring=match_string,
            replacement=replacement,
            initiators=initiators,
            url=url,
            method=method,
        )

    def remove_rule(self, description: str) -> Any:
        return call_zap(
            self._replacer.remove_rule,
            description=description,
        )

    def set_enabled(
        self,
        description: str,
        enabled: bool,
    ) -> Any:
        return call_zap(
            self._replacer.set_enabled,
            description=description,
            bool=enabled,
        )

    # ================================================================
    # VIEWS
    # ================================================================

    def rules(self) -> Any:
        return get_zap_property(
            self._replacer,
            "rules",
        )