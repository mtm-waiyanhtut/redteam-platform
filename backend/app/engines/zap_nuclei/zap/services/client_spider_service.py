
from typing import Any

from app.engines.zap_nuclei.zap.client.factory import call_zap


class ZapClientSpiderService:

    def __init__(self, zap):
        self._zap = zap

    def scan(
        self,
        browser: str | None = None,
        url: str | None = None,
        context_name: str | None = None,
        username: str | None = None,
        subtree_only: bool | None = None,
        max_crawl_depth: int | None = None,
        page_load_time: int | None = None,
        number_of_browsers: int | None = None,
        scope_check: str | None = None,
    ) -> Any:
        return call_zap(
            self._zap.clientSpider.scan,
            browser=browser,
            url=url,
            contextname=context_name,
            username=username,
            subtreeonly=subtree_only,
            maxcrawldepth=max_crawl_depth,
            pageloadtime=page_load_time,
            numberofbrowsers=number_of_browsers,
            scopecheck=scope_check,
        )

    def stop(self, scan_id: str) -> Any:
        return call_zap(
            self._zap.clientSpider.stop,
            scanid=scan_id,
        )

    def status(self, scan_id: str) -> Any:
        return call_zap(
            self._zap.clientSpider.status,
            scanid=scan_id,
        )
