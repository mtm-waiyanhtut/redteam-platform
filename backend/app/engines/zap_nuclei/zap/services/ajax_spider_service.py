from typing import Any

from app.engines.zap_nuclei.zap.client.factory import (
    call_zap,
    get_zap_property,
)


class ZapAjaxSpiderService:
    def __init__(self, zap):
        self._zap = zap
        self._ajax = zap.ajaxSpider

    # ------------------------------------------------------------------
    # Actions
    # ------------------------------------------------------------------

    def add_allowed_resource(
        self,
        regex: str,
        enabled: bool | None = None,
    ) -> Any:
        return call_zap(
            self._ajax.add_allowed_resource,
            regex=regex,
            enabled=enabled,
        )

    def add_excluded_element(
        self,
        context_name: str,
        description: str,
        element: str,
    ) -> Any:
        return call_zap(
            self._ajax.add_excluded_element,
            contextname=context_name,
            description=description,
            element=element,
        )

    def modify_excluded_element(
        self,
        context_name: str,
        description: str,
        element: str,
    ) -> Any:
        return call_zap(
            self._ajax.modify_excluded_element,
            contextname=context_name,
            description=description,
            element=element,
        )

    def remove_allowed_resource(self, regex: str) -> Any:
        return call_zap(
            self._ajax.remove_allowed_resource,
            regex=regex,
        )

    def remove_excluded_element(
        self,
        context_name: str,
        description: str,
    ) -> Any:
        return call_zap(
            self._ajax.remove_excluded_element,
            contextname=context_name,
            description=description,
        )

    def scan(
        self,
        url: str | None = None,
        in_scope: bool | None = None,
        context_name: str | None = None,
        subtree_only: bool | None = None,
    ) -> Any:
        return call_zap(
            self._ajax.scan,
            url=url,
            inscope=in_scope,
            contextname=context_name,
            subtreeonly=subtree_only,
        )

    def scan_as_user(
        self,
        context_name: str,
        username: str,
        url: str | None = None,
        subtree_only: bool | None = None,
    ) -> Any:
        return call_zap(
            self._ajax.scan_as_user,
            contextname=context_name,
            username=username,
            url=url,
            subtreeonly=subtree_only,
        )

    def set_enabled_allowed_resource(
        self,
        regex: str,
        enabled: bool,
    ) -> Any:
        return call_zap(
            self._ajax.set_enabled_allowed_resource,
            regex=regex,
            enabled=enabled,
        )

    def set_option_browser_id(self, browser_id: str) -> Any:
        return call_zap(
            self._ajax.set_option_browser_id,
            String=browser_id,
        )

    def set_option_click_default_elems(self, enabled: bool) -> Any:
        return call_zap(
            self._ajax.set_option_click_default_elems,
            Boolean=enabled,
        )

    def set_option_click_elems_once(self, enabled: bool) -> Any:
        return call_zap(
            self._ajax.set_option_click_elems_once,
            Boolean=enabled,
        )

    def set_option_enable_extensions(self, enabled: bool) -> Any:
        return call_zap(
            self._ajax.set_option_enable_extensions,
            Boolean=enabled,
        )

    def set_option_event_wait(self, event_wait: int) -> Any:
        return call_zap(
            self._ajax.set_option_event_wait,
            Integer=event_wait,
        )

    def set_option_logout_avoidance(self, enabled: bool) -> Any:
        return call_zap(
            self._ajax.set_option_logout_avoidance,
            Boolean=enabled,
        )

    def set_option_max_crawl_depth(self, max_depth: int) -> Any:
        return call_zap(
            self._ajax.set_option_max_crawl_depth,
            Integer=max_depth,
        )

    def set_option_max_crawl_states(self, max_states: int) -> Any:
        return call_zap(
            self._ajax.set_option_max_crawl_states,
            Integer=max_states,
        )

    def set_option_max_duration(self, max_duration: int) -> Any:
        return call_zap(
            self._ajax.set_option_max_duration,
            Integer=max_duration,
        )

    def set_option_number_of_browsers(self, number: int) -> Any:
        return call_zap(
            self._ajax.set_option_number_of_browsers,
            Integer=number,
        )

    def set_option_random_inputs(self, enabled: bool) -> Any:
        return call_zap(
            self._ajax.set_option_random_inputs,
            Boolean=enabled,
        )

    def set_option_reload_wait(self, reload_wait: int) -> Any:
        return call_zap(
            self._ajax.set_option_reload_wait,
            Integer=reload_wait,
        )

    def set_option_scope_check(self, scope_check: str) -> Any:
        return call_zap(
            self._ajax.set_option_scope_check,
            String=scope_check,
        )

    def stop(self) -> Any:
        return call_zap(self._ajax.stop)

    # ------------------------------------------------------------------
    # Views
    # ------------------------------------------------------------------

    def allowed_resources(self) -> Any:
        return call_zap(self._ajax.allowed_resources)

    def excluded_elements(self, context_name: str) -> Any:
        return call_zap(
            self._ajax.excluded_elements,
            contextname=context_name,
        )

    def full_results(self) -> Any:
        return call_zap(self._ajax.full_results)

    def number_of_results(self) -> Any:
        return call_zap(self._ajax.number_of_results)

    def option_browser_id(self) -> Any:
        return get_zap_property(self._ajax, "option_browser_id")

    def option_click_default_elems(self) -> Any:
        return get_zap_property(self._ajax, "option_click_default_elems")

    def option_click_elems_once(self) -> Any:
        return get_zap_property(self._ajax, "option_click_elems_once")

    def option_enable_extensions(self) -> Any:
        return get_zap_property(self._ajax, "option_enable_extensions")

    def option_event_wait(self) -> Any:
        return get_zap_property(self._ajax, "option_event_wait")

    def option_logout_avoidance(self) -> Any:
        return get_zap_property(self._ajax, "option_logout_avoidance")

    def option_max_crawl_depth(self) -> Any:
        return get_zap_property(self._ajax, "option_max_crawl_depth")

    def option_max_crawl_states(self) -> Any:
        return get_zap_property(self._ajax, "option_max_crawl_states")

    def option_max_duration(self) -> Any:
        return get_zap_property(self._ajax, "option_max_duration")

    def option_number_of_browsers(self) -> Any:
        return get_zap_property(self._ajax, "option_number_of_browsers")

    def option_random_inputs(self) -> Any:
        return get_zap_property(self._ajax, "option_random_inputs")

    def option_reload_wait(self) -> Any:
        return get_zap_property(self._ajax, "option_reload_wait")

    def option_scope_check(self) -> Any:
        return get_zap_property(self._ajax, "option_scope_check")

    def results(self) -> Any:
        return call_zap(self._ajax.results)

    def status(self) -> Any:
        return get_zap_property(self._ajax, "status")