from typing import Any

from app.engines.zap_nuclei.zap.client.factory import (
    call_zap,
    get_zap_property,
)


class ZapAuthenticationService:
    def __init__(self, zap):
        self._authentication = zap.authentication

    # ================================================================
    # ACTIONS
    # ================================================================

    def set_authentication_method(
        self,
        context_id: str,
        auth_method_name: str,
        auth_method_config_params: str | None = None,
    ) -> Any:
        return call_zap(
            self._authentication.set_authentication_method,
            contextid=context_id,
            authmethodname=auth_method_name,
            authmethodconfigparams=auth_method_config_params,
        )

    def set_logged_in_indicator(
        self,
        context_id: str,
        logged_in_indicator_regex: str,
    ) -> Any:
        return call_zap(
            self._authentication.set_logged_in_indicator,
            contextid=context_id,
            loggedinindicatorregex=logged_in_indicator_regex,
        )

    def set_logged_out_indicator(
        self,
        context_id: str,
        logged_out_indicator_regex: str,
    ) -> Any:
        return call_zap(
            self._authentication.set_logged_out_indicator,
            contextid=context_id,
            loggedoutindicatorregex=logged_out_indicator_regex,
        )

    # ================================================================
    # VIEWS
    # ================================================================

    def get_authentication_method(self, context_id: str) -> Any:
        return call_zap(
            self._authentication.get_authentication_method,
            contextid=context_id,
        )

    def get_authentication_method_config_params(
        self,
        auth_method_name: str,
    ) -> Any:
        return call_zap(
            self._authentication.get_authentication_method_config_params,
            authmethodname=auth_method_name,
        )

    def get_logged_in_indicator(self, context_id: str) -> Any:
        return call_zap(
            self._authentication.get_logged_in_indicator,
            contextid=context_id,
        )

    def get_logged_out_indicator(self, context_id: str) -> Any:
        return call_zap(
            self._authentication.get_logged_out_indicator,
            contextid=context_id,
        )

    def get_supported_authentication_methods(self) -> Any:
        return get_zap_property(
            self._authentication,
            "get_supported_authentication_methods",
        )