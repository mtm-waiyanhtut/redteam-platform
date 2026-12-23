from typing import Any

from app.engines.zap_nuclei.zap.client.factory import (
    call_zap,
    get_zap_property,
)


class ZapForcedUserService:
    def __init__(self, zap):
        self._forced_user = zap.forcedUser

    # ================================================================
    # ACTIONS
    # ================================================================

    def set_forced_user(
        self,
        context_id: str,
        user_id: str,
    ) -> Any:
        return call_zap(
            self._forced_user.set_forced_user,
            contextid=context_id,
            userid=user_id,
        )

    def set_forced_user_mode_enabled(
        self,
        enabled: bool,
    ) -> Any:
        return call_zap(
            self._forced_user.set_forced_user_mode_enabled,
            boolean=enabled,
        )

    # ================================================================
    # VIEWS
    # ================================================================

    def get_forced_user(self, context_id: str) -> Any:
        return call_zap(
            self._forced_user.get_forced_user,
            contextid=context_id,
        )

    def is_forced_user_mode_enabled(self) -> Any:
        return get_zap_property(
            self._forced_user,
            "is_forced_user_mode_enabled",
        )