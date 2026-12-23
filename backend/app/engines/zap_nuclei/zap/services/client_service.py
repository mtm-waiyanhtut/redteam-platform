from typing import Any

from app.engines.zap_nuclei.zap.client.factory import call_zap


class ZapClientService:
    def __init__(self, zap):
        self._client = zap.client

    # ================================================================
    # ACTIONS
    # ================================================================

    def export_client_map(self, path_yaml: str) -> Any:
        return call_zap(
            self._client.export_client_map,
            pathyaml=path_yaml,
        )

    def report_event(self, event_json: str) -> Any:
        return call_zap(
            self._client.report_event,
            eventjson=event_json,
        )

    def report_object(self, object_json: str) -> Any:
        return call_zap(
            self._client.report_object,
            objectjson=object_json,
        )

    def report_zest_script(self, script_json: str) -> Any:
        return call_zap(
            self._client.report_zest_script,
            scriptjson=script_json,
        )

    def report_zest_statement(self, statement_json: str) -> Any:
        return call_zap(
            self._client.report_zest_statement,
            statementjson=statement_json,
        )