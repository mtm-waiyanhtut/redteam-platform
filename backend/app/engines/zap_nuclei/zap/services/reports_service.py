from typing import Any

from app.engines.zap_nuclei.zap.client.factory import (
    call_zap,
    get_zap_property,
)


class ZapReportsService:
    def __init__(self, zap):
        self._reports = zap.reports

    # ================================================================
    # ACTIONS
    # ================================================================

    def generate(
        self,
        title: str,
        template: str,
        theme: str | None = None,
        description: str | None = None,
        contexts: str | None = None,
        sites: str | None = None,
        sections: str | None = None,
        included_confidences: str | None = None,
        included_risks: str | None = None,
        report_filename: str | None = None,
        report_filename_pattern: str | None = None,
        report_dir: str | None = None,
        display: str | None = None,
    ) -> Any:
        return call_zap(
            self._reports.generate,
            title=title,
            template=template,
            theme=theme,
            description=description,
            contexts=contexts,
            sites=sites,
            sections=sections,
            includedconfidences=included_confidences,
            includedrisks=included_risks,
            reportfilename=report_filename,
            reportfilenamepattern=report_filename_pattern,
            reportdir=report_dir,
            display=display,
        )

    # ================================================================
    # VIEWS
    # ================================================================

    def template_details(self, template: str) -> Any:
        return call_zap(
            self._reports.template_details,
            template=template,
        )

    @property
    def templates(self) -> Any:
        return get_zap_property(self._reports, "templates")