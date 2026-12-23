
from __future__ import annotations

from typing import Any

from zapv2 import ZAPv2

from ..client.factory import call_zap, get_zap_property


class ZapContextService:
    """Direct wrappers for the ZAP Context API."""

    def __init__(self, zap: ZAPv2) -> None:
        self._zap = zap

    # ==================================================
    # ACTIONS
    # ==================================================

    def exclude_all_context_technologies(
        self,
        context_name: str,
    ) -> Any:
        return call_zap(
            self._zap.context.exclude_all_context_technologies,
            contextname=context_name,
        )

    def exclude_context_technologies(
        self,
        context_name: str,
        technology_names: str,
    ) -> Any:
        return call_zap(
            self._zap.context.exclude_context_technologies,
            contextname=context_name,
            technologynames=technology_names,
        )

    def exclude_from_context(
        self,
        context_name: str,
        regex: str,
    ) -> Any:
        return call_zap(
            self._zap.context.exclude_from_context,
            contextname=context_name,
            regex=regex,
        )

    def export_context(
        self,
        context_name: str,
        context_file: str,
    ) -> Any:
        return call_zap(
            self._zap.context.export_context,
            contextname=context_name,
            contextfile=context_file,
        )

    def import_context(
        self,
        context_file: str,
    ) -> Any:
        return call_zap(
            self._zap.context.import_context,
            contextfile=context_file,
        )

    def include_all_context_technologies(
        self,
        context_name: str,
    ) -> Any:
        return call_zap(
            self._zap.context.include_all_context_technologies,
            contextname=context_name,
        )

    def include_context_technologies(
        self,
        context_name: str,
        technology_names: str,
    ) -> Any:
        return call_zap(
            self._zap.context.include_context_technologies,
            contextname=context_name,
            technologynames=technology_names,
        )

    def include_in_context(
        self,
        context_name: str,
        regex: str,
    ) -> Any:
        return call_zap(
            self._zap.context.include_in_context,
            contextname=context_name,
            regex=regex,
        )

    def create_context(
        self,
        context_name: str,
    ) -> Any:
        return call_zap(
            self._zap.context.new_context,
            contextname=context_name,
        )

    def remove_context(
        self,
        context_name: str,
    ) -> Any:
        return call_zap(
            self._zap.context.remove_context,
            contextname=context_name,
        )

    def set_context_checking_strategy(
        self,
        context_name: str,
        checking_strategy: str,
        poll_url: str | None = None,
        poll_data: str | None = None,
        poll_headers: str | None = None,
        poll_frequency: str | None = None,
        poll_frequency_units: str | None = None,
    ) -> Any:
        return call_zap(
            self._zap.context.set_context_checking_strategy,
            contextname=context_name,
            checkingstrategy=checking_strategy,
            pollurl=poll_url,
            polldata=poll_data,
            pollheaders=poll_headers,
            pollfrequency=poll_frequency,
            pollfrequencyunits=poll_frequency_units,
        )

    def set_context_in_scope(
        self,
        context_name: str,
        boolean_in_scope: str,
    ) -> Any:
        return call_zap(
            self._zap.context.set_context_in_scope,
            contextname=context_name,
            booleaninscope=boolean_in_scope,
        )

    def set_context_regexes(
        self,
        context_name: str,
        include_regexes: str,
        exclude_regexes: str,
    ) -> Any:
        return call_zap(
            self._zap.context.set_context_regexs,
            contextname=context_name,
            incregexs=include_regexes,
            excregexs=exclude_regexes,
        )

    # ==================================================
    # VIEWS
    # ==================================================

    def get_context(
        self,
        context_name: str,
    ) -> Any:
        return call_zap(
            self._zap.context.context,
            contextname=context_name,
        )

    def list_contexts(self) -> Any:
        return get_zap_property(
            self._zap.context,
            "context_list",
        )

    def get_exclude_regexes(
        self,
        context_name: str,
    ) -> Any:
        return call_zap(
            self._zap.context.exclude_regexs,
            contextname=context_name,
        )

    def get_excluded_technologies(
        self,
        context_name: str,
    ) -> Any:
        return call_zap(
            self._zap.context.excluded_technology_list,
            contextname=context_name,
        )

    def get_include_regexes(
        self,
        context_name: str,
    ) -> Any:
        return call_zap(
            self._zap.context.include_regexs,
            contextname=context_name,
        )

    def get_included_technologies(
        self,
        context_name: str,
    ) -> Any:
        return call_zap(
            self._zap.context.included_technology_list,
            contextname=context_name,
        )

    def list_technologies(self) -> Any:
        return get_zap_property(
            self._zap.context,
            "technology_list",
        )

    def list_context_urls(
        self,
        context_name: str,
    ) -> Any:
        return call_zap(
            self._zap.context.urls,
            contextname=context_name,
        )
