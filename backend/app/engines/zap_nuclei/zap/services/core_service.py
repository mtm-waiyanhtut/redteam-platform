from typing import Any

from app.engines.zap_nuclei.zap.client.factory import (
    call_zap,
    get_zap_property,
)


class ZapCoreService:
    def __init__(self, zap):
        self._zap = zap
        self._core = zap.core

    # ================================================================
    # ACTIONS
    # ================================================================

    def access_url(
        self,
        url: str,
        follow_redirects: bool | None = None,
    ) -> Any:
        return call_zap(
            self._core.access_url,
            url=url,
            followredirects=follow_redirects,
        )

    def add_proxy_chain_excluded_domain(
        self,
        value: str,
        is_regex: bool | None = None,
        is_enabled: bool | None = None,
    ) -> Any:
        return call_zap(
            self._core.add_proxy_chain_excluded_domain,
            value=value,
            isregex=is_regex,
            isenabled=is_enabled,
        )

    def clear_excluded_from_proxy(self) -> Any:
        return call_zap(self._core.clear_excluded_from_proxy)

    def create_sbom_zip(self, file_path: str) -> Any:
        return call_zap(
            self._core.create_sbom_zip,
            filepath=file_path,
        )

    def delete_alert(self, alert_id: str) -> Any:
        return call_zap(
            self._core.delete_alert,
            id=alert_id,
        )

    def delete_all_alerts(self) -> Any:
        return call_zap(self._core.delete_all_alerts)

    def delete_site_node(
        self,
        url: str,
        method: str | None = None,
        post_data: str | None = None,
    ) -> Any:
        return call_zap(
            self._core.delete_site_node,
            url=url,
            method=method,
            postdata=post_data,
        )

    def disable_all_proxy_chain_excluded_domains(self) -> Any:
        return call_zap(
            self._core.disable_all_proxy_chain_excluded_domains
        )

    def disable_client_certificate(self) -> Any:
        return call_zap(self._core.disable_client_certificate)

    def enable_all_proxy_chain_excluded_domains(self) -> Any:
        return call_zap(
            self._core.enable_all_proxy_chain_excluded_domains
        )

    def enable_pkcs12_client_certificate(
        self,
        file_path: str,
        password: str,
        index: int | None = None,
    ) -> Any:
        return call_zap(
            self._core.enable_pkcs_12_client_certificate,
            filepath=file_path,
            password=password,
            index=index,
        )

    def exclude_from_proxy(self, regex: str) -> Any:
        return call_zap(
            self._core.exclude_from_proxy,
            regex=regex,
        )

    def generate_root_ca(self) -> Any:
        return call_zap(self._core.generate_root_ca)

    def load_session(self, name: str) -> Any:
        return call_zap(
            self._core.load_session,
            name=name,
        )

    def modify_proxy_chain_excluded_domain(
        self,
        index: int,
        value: str | None = None,
        is_regex: bool | None = None,
        is_enabled: bool | None = None,
    ) -> Any:
        return call_zap(
            self._core.modify_proxy_chain_excluded_domain,
            idx=index,
            value=value,
            isregex=is_regex,
            isenabled=is_enabled,
        )

    def new_session(
        self,
        name: str | None = None,
        overwrite: bool | None = None,
    ) -> Any:
        return call_zap(
            self._core.new_session,
            name=name,
            overwrite=overwrite,
        )

    def remove_proxy_chain_excluded_domain(self, index: int) -> Any:
        return call_zap(
            self._core.remove_proxy_chain_excluded_domain,
            idx=index,
        )

    def run_garbage_collection(self) -> Any:
        return call_zap(self._core.run_garbage_collection)

    def save_session(
        self,
        name: str,
        overwrite: bool | None = None,
    ) -> Any:
        return call_zap(
            self._core.save_session,
            name=name,
            overwrite=overwrite,
        )

    def send_request(
        self,
        request: str,
        follow_redirects: bool | None = None,
    ) -> Any:
        return call_zap(
            self._core.send_request,
            request=request,
            followredirects=follow_redirects,
        )

    def set_home_directory(self, directory: str) -> Any:
        return call_zap(
            self._core.set_home_directory,
            dir=directory,
        )

    def set_log_level(self, name: str, log_level: str) -> Any:
        return call_zap(
            self._core.set_log_level,
            name=name,
            loglevel=log_level,
        )

    def set_mode(self, mode: str) -> Any:
        return call_zap(
            self._core.set_mode,
            mode=mode,
        )

    def set_option_alert_overrides_file_path(
        self,
        file_path: str | None = None,
    ) -> Any:
        return call_zap(
            self._core.set_option_alert_overrides_file_path,
            filepath=file_path,
        )

    def set_option_default_user_agent(self, user_agent: str) -> Any:
        return call_zap(
            self._core.set_option_default_user_agent,
            string=user_agent,
        )

    def set_option_dns_ttl_successful_queries(self, ttl: int) -> Any:
        return call_zap(
            self._core.set_option_dns_ttl_successful_queries,
            integer=ttl,
        )

    def set_option_http_state_enabled(self, enabled: bool) -> Any:
        return call_zap(
            self._core.set_option_http_state_enabled,
            boolean=enabled,
        )

    def set_option_maximum_alert_instances(self, number: int) -> Any:
        return call_zap(
            self._core.set_option_maximum_alert_instances,
            numberofinstances=number,
        )

    def set_option_merge_related_alerts(self, enabled: bool) -> Any:
        return call_zap(
            self._core.set_option_merge_related_alerts,
            enabled=enabled,
        )

    def set_option_proxy_chain_name(self, name: str) -> Any:
        return call_zap(
            self._core.set_option_proxy_chain_name,
            string=name,
        )

    def set_option_proxy_chain_password(self, password: str) -> Any:
        return call_zap(
            self._core.set_option_proxy_chain_password,
            string=password,
        )

    def set_option_proxy_chain_port(self, port: int) -> Any:
        return call_zap(
            self._core.set_option_proxy_chain_port,
            integer=port,
        )

    def set_option_proxy_chain_prompt(self, enabled: bool) -> Any:
        return call_zap(
            self._core.set_option_proxy_chain_prompt,
            boolean=enabled,
        )

    def set_option_proxy_chain_realm(self, realm: str) -> Any:
        return call_zap(
            self._core.set_option_proxy_chain_realm,
            string=realm,
        )

    def set_option_proxy_chain_skip_name(self, name: str) -> Any:
        # Legacy endpoint. Prefer add/modify/remove proxy-chain exclusions.
        return call_zap(
            self._core.set_option_proxy_chain_skip_name,
            string=name,
        )

    def set_option_proxy_chain_user_name(self, username: str) -> Any:
        return call_zap(
            self._core.set_option_proxy_chain_user_name,
            string=username,
        )

    def set_option_single_cookie_request_header(self, enabled: bool) -> Any:
        return call_zap(
            self._core.set_option_single_cookie_request_header,
            boolean=enabled,
        )

    def set_option_timeout_in_secs(self, timeout: int) -> Any:
        return call_zap(
            self._core.set_option_timeout_in_secs,
            integer=timeout,
        )

    def set_option_use_proxy_chain(self, enabled: bool) -> Any:
        return call_zap(
            self._core.set_option_use_proxy_chain,
            boolean=enabled,
        )

    def set_option_use_proxy_chain_auth(self, enabled: bool) -> Any:
        return call_zap(
            self._core.set_option_use_proxy_chain_auth,
            boolean=enabled,
        )

    def set_option_use_socks_proxy(self, enabled: bool) -> Any:
        return call_zap(
            self._core.set_option_use_socks_proxy,
            boolean=enabled,
        )

    def shutdown(self) -> Any:
        return call_zap(self._core.shutdown)

    def snapshot_session(
        self,
        name: str | None = None,
        overwrite: bool | None = None,
    ) -> Any:
        return call_zap(
            self._core.snapshot_session,
            name=name,
            overwrite=overwrite,
        )

    # ================================================================
    # VIEWS
    # ================================================================

    def alert(self, alert_id: str) -> Any:
        return call_zap(
            self._core.alert,
            id=alert_id,
        )

    def alerts(
        self,
        base_url: str | None = None,
        start: int | None = None,
        count: int | None = None,
        risk_id: int | None = None,
    ) -> Any:
        return call_zap(
            self._core.alerts,
            baseurl=base_url,
            start=start,
            count=count,
            riskid=risk_id,
        )

    def alerts_summary(self, base_url: str | None = None) -> Any:
        return call_zap(
            self._core.alerts_summary,
            baseurl=base_url,
        )

    def child_nodes(self, url: str | None = None) -> Any:
        return call_zap(
            self._core.child_nodes,
            url=url,
        )

    def excluded_from_proxy(self) -> Any:
        return get_zap_property(self._core, "excluded_from_proxy")

    def get_log_level(self, name: str | None = None) -> Any:
        return call_zap(
            self._core.get_log_level,
            name=name,
        )

    def home_directory(self) -> Any:
        return get_zap_property(self._core, "home_directory")

    def hosts(self) -> Any:
        return get_zap_property(self._core, "hosts")

    def message(self, message_id: str) -> Any:
        return call_zap(
            self._core.message,
            id=message_id,
        )

    def messages(
        self,
        base_url: str | None = None,
        start: int | None = None,
        count: int | None = None,
    ) -> Any:
        return call_zap(
            self._core.messages,
            baseurl=base_url,
            start=start,
            count=count,
        )

    def messages_by_id(self, ids: str) -> Any:
        return call_zap(
            self._core.messages_by_id,
            ids=ids,
        )

    def mode(self) -> Any:
        return get_zap_property(self._core, "mode")

    def number_of_alerts(
        self,
        base_url: str | None = None,
        risk_id: int | None = None,
    ) -> Any:
        return call_zap(
            self._core.number_of_alerts,
            baseurl=base_url,
            riskid=risk_id,
        )

    def number_of_messages(self, base_url: str | None = None) -> Any:
        return call_zap(
            self._core.number_of_messages,
            baseurl=base_url,
        )

    def option_alert_overrides_file_path(self) -> Any:
        return get_zap_property(
            self._core,
            "option_alert_overrides_file_path",
        )

    def option_default_user_agent(self) -> Any:
        return get_zap_property(
            self._core,
            "option_default_user_agent",
        )

    def option_dns_ttl_successful_queries(self) -> Any:
        return get_zap_property(
            self._core,
            "option_dns_ttl_successful_queries",
        )

    def option_http_state(self) -> Any:
        return get_zap_property(self._core, "option_http_state")

    def option_http_state_enabled(self) -> Any:
        return get_zap_property(
            self._core,
            "option_http_state_enabled",
        )

    def option_maximum_alert_instances(self) -> Any:
        return get_zap_property(
            self._core,
            "option_maximum_alert_instances",
        )

    def option_merge_related_alerts(self) -> Any:
        return get_zap_property(
            self._core,
            "option_merge_related_alerts",
        )

    def option_proxy_chain_name(self) -> Any:
        return get_zap_property(self._core, "option_proxy_chain_name")

    def option_proxy_chain_password(self) -> Any:
        return get_zap_property(self._core, "option_proxy_chain_password")

    def option_proxy_chain_port(self) -> Any:
        return get_zap_property(self._core, "option_proxy_chain_port")

    def option_proxy_chain_prompt(self) -> Any:
        return get_zap_property(self._core, "option_proxy_chain_prompt")

    def option_proxy_chain_realm(self) -> Any:
        return get_zap_property(self._core, "option_proxy_chain_realm")

    def option_proxy_chain_skip_name(self) -> Any:
        return get_zap_property(
            self._core,
            "option_proxy_chain_skip_name",
        )

    def option_proxy_chain_user_name(self) -> Any:
        return get_zap_property(
            self._core,
            "option_proxy_chain_user_name",
        )

    def option_proxy_excluded_domains(self) -> Any:
        return get_zap_property(
            self._core,
            "option_proxy_excluded_domains",
        )

    def option_proxy_excluded_domains_enabled(self) -> Any:
        return get_zap_property(
            self._core,
            "option_proxy_excluded_domains_enabled",
        )

    def option_single_cookie_request_header(self) -> Any:
        return get_zap_property(
            self._core,
            "option_single_cookie_request_header",
        )

    def option_timeout_in_secs(self) -> Any:
        return get_zap_property(self._core, "option_timeout_in_secs")

    def option_use_proxy_chain(self) -> Any:
        return get_zap_property(self._core, "option_use_proxy_chain")

    def option_use_proxy_chain_auth(self) -> Any:
        return get_zap_property(
            self._core,
            "option_use_proxy_chain_auth",
        )

    def option_use_socks_proxy(self) -> Any:
        return get_zap_property(self._core, "option_use_socks_proxy")

    def proxy_chain_excluded_domains(self) -> Any:
        return get_zap_property(
            self._core,
            "proxy_chain_excluded_domains",
        )

    def session_location(self) -> Any:
        return get_zap_property(self._core, "session_location")

    def sites(self) -> Any:
        return get_zap_property(self._core, "sites")

    def urls(self, base_url: str | None = None) -> Any:
        return call_zap(
            self._core.urls,
            baseurl=base_url,
        )

    def version(self) -> Any:
        return get_zap_property(self._core, "version")

    def zap_home_path(self) -> Any:
        return get_zap_property(self._core, "zap_home_path")

    # ================================================================
    # OTHER
    # ================================================================

    def file_download(self, filename: str) -> Any:
        return call_zap(
            self._core.file_download,
            filename=filename,
        )

    def file_upload(self, filename: str, file_contents: str) -> Any:
        return call_zap(
            self._core.file_upload,
            filename=filename,
            filecontents=file_contents,
        )

    def html_report(self) -> Any:
        return call_zap(self._core.htmlreport)

    def json_report(self) -> Any:
        return call_zap(self._core.jsonreport)

    def md_report(self) -> Any:
        return call_zap(self._core.mdreport)

    def message_har(self, message_id: str) -> Any:
        return call_zap(
            self._core.message_har,
            id=message_id,
        )

    def messages_har(
        self,
        base_url: str | None = None,
        start: int | None = None,
        count: int | None = None,
    ) -> Any:
        return call_zap(
            self._core.messages_har,
            baseurl=base_url,
            start=start,
            count=count,
        )

    def messages_har_by_id(self, ids: str) -> Any:
        return call_zap(
            self._core.messages_har_by_id,
            ids=ids,
        )

    def proxy_pac(self) -> Any:
        return call_zap(self._core.proxy_pac)

    def root_cert(self) -> Any:
        return call_zap(self._core.rootcert)

    def send_har_request(
        self,
        request: str,
        follow_redirects: bool | None = None,
    ) -> Any:
        return call_zap(
            self._core.send_har_request,
            request=request,
            followredirects=follow_redirects,
        )

    def set_proxy(self, proxy: str) -> Any:
        return call_zap(
            self._core.setproxy,
            proxy=proxy,
        )

    def xml_report(self) -> Any:
        return call_zap(self._core.xmlreport)