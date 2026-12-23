from typing import Any

from app.engines.zap_nuclei.zap.client.factory import call_zap


class ZapUsersService:
    def __init__(self, zap):
        self._users = zap.users

    # ================================================================
    # ACTIONS
    # ================================================================

    def authenticate_as_user(
        self,
        context_id: str,
        user_id: str,
    ) -> Any:
        return call_zap(
            self._users.authenticate_as_user,
            contextid=context_id,
            userid=user_id,
        )

    def new_user(
        self,
        context_id: str,
        name: str,
    ) -> Any:
        return call_zap(
            self._users.new_user,
            contextid=context_id,
            name=name,
        )

    def poll_as_user(
        self,
        context_id: str,
        user_id: str,
    ) -> Any:
        return call_zap(
            self._users.poll_as_user,
            contextid=context_id,
            userid=user_id,
        )

    def remove_user(
        self,
        context_id: str,
        user_id: str,
    ) -> Any:
        return call_zap(
            self._users.remove_user,
            contextid=context_id,
            userid=user_id,
        )

    def set_authentication_credentials(
        self,
        context_id: str,
        user_id: str,
        auth_credentials_config_params: str,
    ) -> Any:
        return call_zap(
            self._users.set_authentication_credentials,
            contextid=context_id,
            userid=user_id,
            authcredentialsconfigparams=auth_credentials_config_params,
        )

    def set_authentication_state(
        self,
        context_id: str,
        user_id: str,
        last_poll_result: str | None = None,
        last_poll_time_in_ms: str | None = None,
        requests_since_last_poll: str | None = None,
    ) -> Any:
        return call_zap(
            self._users.set_authentication_state,
            contextid=context_id,
            userid=user_id,
            lastpollresult=last_poll_result,
            lastpolltimeinms=last_poll_time_in_ms,
            requestssincelastpoll=requests_since_last_poll,
        )

    def set_cookie(
        self,
        context_id: str,
        user_id: str,
        domain: str,
        name: str,
        value: str,
        path: str | None = None,
        secure: str | None = None,
    ) -> Any:
        return call_zap(
            self._users.set_cookie,
            contextid=context_id,
            userid=user_id,
            domain=domain,
            name=name,
            value=value,
            path=path,
            secure=secure,
        )

    def set_user_enabled(
        self,
        context_id: str,
        user_id: str,
        enabled: bool,
    ) -> Any:
        return call_zap(
            self._users.set_user_enabled,
            contextid=context_id,
            userid=user_id,
            enabled=enabled,
        )

    def set_user_name(
        self,
        context_id: str,
        user_id: str,
        name: str,
    ) -> Any:
        return call_zap(
            self._users.set_user_name,
            contextid=context_id,
            userid=user_id,
            name=name,
        )

    # ================================================================
    # VIEWS
    # ================================================================

    def get_authentication_credentials(
        self,
        context_id: str,
        user_id: str,
    ) -> Any:
        return call_zap(
            self._users.get_authentication_credentials,
            contextid=context_id,
            userid=user_id,
        )

    def get_authentication_credentials_config_params(
        self,
        context_id: str,
    ) -> Any:
        return call_zap(
            self._users.get_authentication_credentials_config_params,
            contextid=context_id,
        )

    def get_authentication_session(
        self,
        context_id: str,
        user_id: str,
    ) -> Any:
        return call_zap(
            self._users.get_authentication_session,
            contextid=context_id,
            userid=user_id,
        )

    def get_authentication_state(
        self,
        context_id: str,
        user_id: str,
    ) -> Any:
        return call_zap(
            self._users.get_authentication_state,
            contextid=context_id,
            userid=user_id,
        )

    def get_user_by_id(
        self,
        context_id: str,
        user_id: str,
    ) -> Any:
        return call_zap(
            self._users.get_user_by_id,
            contextid=context_id,
            userid=user_id,
        )

    def users_list(
        self,
        context_id: str | None = None,
    ) -> Any:
        return call_zap(
            self._users.users_list,
            contextid=context_id,
        )