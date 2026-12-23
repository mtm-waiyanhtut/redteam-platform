
from typing import Any

from app.engines.zap_nuclei.zap.client.factory import call_zap


class ZapSpiderService:

    def __init__(self, zap):
        self._zap = zap

    # ------------------------------------------------------------------
    # Actions - Scan management
    # ------------------------------------------------------------------

    def scan(
        self,
        url: str,
        max_children: int | None = None,
        recurse: bool | None = None,
        context_name: str | None = None,
        subtree_only: bool | None = None,
    ) -> Any:
        return call_zap(
            self._zap.spider.scan,
            url,
            maxchildren=max_children,
            recurse=recurse,
            contextname=context_name,
            subtreeonly=subtree_only,
        )

    def scan_as_user(
        self,
        context_id: str,
        user_id: str,
        url: str,
        max_children: int | None = None,
        recurse: bool | None = None,
        subtree_only: bool | None = None,
    ) -> Any:
        return call_zap(
            self._zap.spider.scan_as_user,
            contextid=context_id,
            userid=user_id,
            url=url,
            maxchildren=max_children,
            recurse=recurse,
            subtreeonly=subtree_only,
        )

    def pause(self, scan_id: str) -> Any:
        return call_zap(self._zap.spider.pause, scanid=scan_id)

    def pause_all_scans(self) -> Any:
        return call_zap(self._zap.spider.pause_all_scans)

    def resume(self, scan_id: str) -> Any:
        return call_zap(self._zap.spider.resume, scanid=scan_id)

    def resume_all_scans(self) -> Any:
        return call_zap(self._zap.spider.resume_all_scans)

    def stop(self, scan_id: str) -> Any:
        return call_zap(self._zap.spider.stop, scanid=scan_id)

    def stop_all_scans(self) -> Any:
        return call_zap(self._zap.spider.stop_all_scans)

    def remove_scan(self, scan_id: str) -> Any:
        return call_zap(self._zap.spider.remove_scan, scanid=scan_id)

    def remove_all_scans(self) -> Any:
        return call_zap(self._zap.spider.remove_all_scans)

    # ------------------------------------------------------------------
    # Actions - Excluded URLs
    # ------------------------------------------------------------------

    def exclude_from_scan(self, regex: str) -> Any:
        return call_zap(self._zap.spider.exclude_from_scan, regex=regex)

    def clear_excluded_from_scan(self) -> Any:
        return call_zap(self._zap.spider.clear_excluded_from_scan)

    # ------------------------------------------------------------------
    # Actions - Domains always in scope
    # ------------------------------------------------------------------

    def add_domain_always_in_scope(
        self,
        value: str,
        is_regex: bool | None = None,
        is_enabled: bool | None = None,
    ) -> Any:
        return call_zap(
            self._zap.spider.add_domain_always_in_scope,
            value=value,
            isregex=is_regex,
            isenabled=is_enabled,
        )

    def modify_domain_always_in_scope(
        self,
        index: str,
        value: str | None = None,
        is_regex: bool | None = None,
        is_enabled: bool | None = None,
    ) -> Any:
        return call_zap(
            self._zap.spider.modify_domain_always_in_scope,
            idx=index,
            value=value,
            isregex=is_regex,
            isenabled=is_enabled,
        )

    def remove_domain_always_in_scope(self, index: str) -> Any:
        return call_zap(
            self._zap.spider.remove_domain_always_in_scope,
            idx=index,
        )

    def disable_all_domains_always_in_scope(self) -> Any:
        return call_zap(
            self._zap.spider.disable_all_domains_always_in_scope
        )

    def enable_all_domains_always_in_scope(self) -> Any:
        return call_zap(
            self._zap.spider.enable_all_domains_always_in_scope
        )

    # ------------------------------------------------------------------
    # Actions - Options
    # ------------------------------------------------------------------

    def set_option_accept_cookies(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_accept_cookies,
            boolean=boolean,
        )

    def set_option_handle_odata_parameters_visited(
        self, boolean: bool
    ) -> Any:
        return call_zap(
            self._zap.spider.set_option_handle_o_data_parameters_visited,
            boolean=boolean,
        )

    def set_option_handle_parameters(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_handle_parameters,
            boolean=boolean,
        )

    def set_option_logout_avoidance(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_logout_avoidance,
            boolean=boolean,
        )

    def set_option_max_children(self, integer: int) -> Any:
        return call_zap(
            self._zap.spider.set_option_max_children,
            integer=integer,
        )

    def set_option_max_depth(self, integer: int) -> Any:
        return call_zap(
            self._zap.spider.set_option_max_depth,
            integer=integer,
        )

    def set_option_max_duration(self, integer: int) -> Any:
        return call_zap(
            self._zap.spider.set_option_max_duration,
            integer=integer,
        )

    def set_option_max_parse_size_bytes(self, integer: int) -> Any:
        return call_zap(
            self._zap.spider.set_option_max_parse_size_bytes,
            integer=integer,
        )

    def set_option_max_scans_in_ui(self, integer: int) -> Any:
        return call_zap(
            self._zap.spider.set_option_max_scans_in_ui,
            integer=integer,
        )

    def set_option_parse_comments(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_parse_comments,
            boolean=boolean,
        )

    def set_option_parse_ds_store(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_parse_ds_store,
            boolean=boolean,
        )

    def set_option_parse_git(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_parse_git,
            boolean=boolean,
        )

    def set_option_parse_robots_txt(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_parse_robots_txt,
            boolean=boolean,
        )

    def set_option_parse_svn_entries(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_parse_svn_entries,
            boolean=boolean,
        )

    def set_option_parse_sitemap_xml(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_parse_sitemap_xml,
            boolean=boolean,
        )

    def set_option_post_form(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_post_form,
            boolean=boolean,
        )

    def set_option_process_form(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_process_form,
            boolean=boolean,
        )

    def set_option_send_referer_header(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_send_referer_header,
            boolean=boolean,
        )

    def set_option_show_advanced_dialog(self, boolean: bool) -> Any:
        return call_zap(
            self._zap.spider.set_option_show_advanced_dialog,
            boolean=boolean,
        )

    def set_option_skip_url_string(self, string: str) -> Any:
        return call_zap(
            self._zap.spider.set_option_skip_url_string,
            string=string,
        )

    def set_option_thread_count(self, integer: int) -> Any:
        return call_zap(
            self._zap.spider.set_option_thread_count,
            integer=integer,
        )

    def set_option_user_agent(self, string: str) -> Any:
        return call_zap(
            self._zap.spider.set_option_user_agent,
            string=string,
        )

    # ------------------------------------------------------------------
    # Views - Scan information
    # ------------------------------------------------------------------

    def added_nodes(self, scan_id: str) -> Any:
        return call_zap(
            self._zap.spider.added_nodes,
            scanid=scan_id,
        )

    def all_urls(self) -> Any:
        return call_zap(self._zap.spider.all_urls)

    def full_results(self, scan_id: str) -> Any:
        return call_zap(
            self._zap.spider.full_results,
            scanid=scan_id,
        )

    def results(self, scan_id: str) -> Any:
        return call_zap(
            self._zap.spider.results,
            scanid=scan_id,
        )

    def scans(self) -> Any:
        return call_zap(self._zap.spider.scans)

    def status(self, scan_id: str) -> Any:
        return call_zap(
            self._zap.spider.status,
            scanid=scan_id,
        )

    # ------------------------------------------------------------------
    # Views - Scope information
    # ------------------------------------------------------------------

    def domains_always_in_scope(self) -> Any:
        return call_zap(
            self._zap.spider.domains_always_in_scope
        )

    def excluded_from_scan(self) -> Any:
        return call_zap(
            self._zap.spider.excluded_from_scan
        )

    # ------------------------------------------------------------------
    # Views - Options
    # ------------------------------------------------------------------

    def option_accept_cookies(self) -> Any:
        return call_zap(self._zap.spider.option_accept_cookies)

    def option_domains_always_in_scope(self) -> Any:
        return call_zap(
            self._zap.spider.option_domains_always_in_scope
        )

    def option_domains_always_in_scope_enabled(self) -> Any:
        return call_zap(
            self._zap.spider.option_domains_always_in_scope_enabled
        )

    def option_handle_odata_parameters_visited(self) -> Any:
        return call_zap(
            self._zap.spider.option_handle_o_data_parameters_visited
        )

    def option_handle_parameters(self) -> Any:
        return call_zap(
            self._zap.spider.option_handle_parameters
        )

    def option_logout_avoidance(self) -> Any:
        return call_zap(
            self._zap.spider.option_logout_avoidance
        )

    def option_max_children(self) -> Any:
        return call_zap(self._zap.spider.option_max_children)

    def option_max_depth(self) -> Any:
        return call_zap(self._zap.spider.option_max_depth)

    def option_max_duration(self) -> Any:
        return call_zap(self._zap.spider.option_max_duration)

    def option_max_parse_size_bytes(self) -> Any:
        return call_zap(
            self._zap.spider.option_max_parse_size_bytes
        )

    def option_max_scans_in_ui(self) -> Any:
        return call_zap(self._zap.spider.option_max_scans_in_ui)

    def option_parse_comments(self) -> Any:
        return call_zap(self._zap.spider.option_parse_comments)

    def option_parse_ds_store(self) -> Any:
        return call_zap(self._zap.spider.option_parse_ds_store)

    def option_parse_git(self) -> Any:
        return call_zap(self._zap.spider.option_parse_git)

    def option_parse_robots_txt(self) -> Any:
        return call_zap(self._zap.spider.option_parse_robots_txt)

    def option_parse_svn_entries(self) -> Any:
        return call_zap(self._zap.spider.option_parse_svn_entries)

    def option_parse_sitemap_xml(self) -> Any:
        return call_zap(self._zap.spider.option_parse_sitemap_xml)

    def option_post_form(self) -> Any:
        return call_zap(self._zap.spider.option_post_form)

    def option_process_form(self) -> Any:
        return call_zap(self._zap.spider.option_process_form)

    def option_send_referer_header(self) -> Any:
        return call_zap(self._zap.spider.option_send_referer_header)

    def option_show_advanced_dialog(self) -> Any:
        return call_zap(self._zap.spider.option_show_advanced_dialog)

    def option_skip_url_string(self) -> Any:
        return call_zap(self._zap.spider.option_skip_url_string)

    def option_thread_count(self) -> Any:
        return call_zap(self._zap.spider.option_thread_count)

    def option_user_agent(self) -> Any:
        return call_zap(self._zap.spider.option_user_agent)
