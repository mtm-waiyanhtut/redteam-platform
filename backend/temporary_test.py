
from __future__ import annotations

import json
import os
import tempfile
from pathlib import Path
from pprint import pprint
from uuid import uuid4

from zapv2 import ZAPv2

from app.engines.zap_nuclei.zap.services.context_service import (
    ZapContextService,
)


# ============================================================
# CONFIGURATION
# ============================================================

ZAP_API_KEY = "usk5l9bsjr8k30svif1gv39l60"
ZAP_ADDRESS = "https://127.0.0.1:8082"

# Unique name so the test does not interfere with existing contexts.
CONTEXT_NAME = f"context-integration-test-{uuid4().hex[:8]}"

EXPORT_PATH = str(
    Path(tempfile.gettempdir()) / f"{CONTEXT_NAME}.context"
)

# Different regex inputs to test bulk and individual operations.
INCLUDE_REGEXES = [
    r"https://example\.com/api/.*",
    r"https://example\.com/dashboard/.*",
]

EXCLUDE_REGEXES = [
    r"https://example\.com/api/logout.*",
    r"https://example\.com/api/admin/.*",
]

ADDITIONAL_INCLUDE_REGEX = r"https://example\.com/profile/.*"
ADDITIONAL_EXCLUDE_REGEX = r"https://example\.com/profile/delete.*"


# ============================================================
# ZAP CONNECTION
# ============================================================

def create_client() -> ZAPv2:
    return ZAPv2(
        apikey=ZAP_API_KEY,
        proxies={
            "http": ZAP_ADDRESS,
            "https": ZAP_ADDRESS,
        },
    )


# ============================================================
# TEST UTILITIES
# ============================================================

def print_separator() -> None:
    print("\n" + "=" * 75)


def print_result(result) -> None:
    print("\nResponse:")
    pprint(result, sort_dicts=False)


def run_step(number: str, title: str, operation, *args, **kwargs):
    print_separator()
    print(f"[{number}] {title}")
    print("-" * 75)

    print("Arguments:")
    if args:
        print("Positional:", args)
    if kwargs:
        pprint(kwargs, sort_dicts=False)

    print("\nExecuting...")

    result = operation(*args, **kwargs)

    print_result(result)
    print(f"\n[{number}] PASSED")

    return result


def verify(condition: bool, description: str) -> None:
    status = "PASSED" if condition else "FAILED"

    print(f"\n[{status}] Verification: {description}")

    if not condition:
        raise AssertionError(description)


# ============================================================
# TEST
# ============================================================

def main() -> None:
    if not ZAP_API_KEY:
        raise RuntimeError(
            "ZAP_API_KEY environment variable is not configured."
        )

    zap = create_client()
    service = ZapContextService(zap)

    context_created = False

    print_separator()
    print("ZAP CONTEXT SERVICE - INTEGRATION TEST")
    print_separator()

    print(f"ZAP Address : {ZAP_ADDRESS}")
    print(f"Context Name: {CONTEXT_NAME}")
    print(f"Export Path : {EXPORT_PATH}")

    try:

        # ====================================================
        # 1. GENERAL VIEWS
        # ====================================================

        existing_contexts = run_step(
            "01",
            "List existing contexts",
            service.list_contexts,
        )

        available_technologies = run_step(
            "02",
            "List all available technologies",
            service.list_technologies,
        )

        verify(
            isinstance(existing_contexts, list),
            "Context list is returned as a list.",
        )

        verify(
            isinstance(available_technologies, list),
            "Technology list is returned as a list.",
        )

        print("\nAvailable technology count:", len(available_technologies))

        # Select two different technologies from ZAP's actual response.
        technology_to_include = next(
            (
                technology
                for technology in available_technologies
                if technology == "Db.MySQL"
            ),
            None,
        )

        technology_to_exclude = next(
            (
                technology
                for technology in available_technologies
                if technology == "Language.PHP"
            ),
            None,
        )

        if not technology_to_include or not technology_to_exclude:
            raise RuntimeError(
                "Required test technologies were not found in ZAP."
            )

        print("\nTechnology selected for inclusion:", technology_to_include)
        print("Technology selected for exclusion:", technology_to_exclude)

        # ====================================================
        # 2. CREATE CONTEXT
        # ====================================================

        context_id = run_step(
            "03",
            "Create a new context",
            service.create_context,
            CONTEXT_NAME,
        )

        context_created = True

        verify(
            context_id is not None,
            "ZAP returned a context ID.",
        )

        # ====================================================
        # 3. INDIVIDUAL REGEX OPERATIONS
        # ====================================================

        run_step(
            "04",
            "Add first inclusion regex",
            service.include_in_context,
            CONTEXT_NAME,
            INCLUDE_REGEXES[0],
        )

        run_step(
            "05",
            "Add first exclusion regex",
            service.exclude_from_context,
            CONTEXT_NAME,
            EXCLUDE_REGEXES[0],
        )

        # ====================================================
        # 4. BULK REGEX OPERATION
        # ====================================================

        run_step(
            "06",
            "Replace context regex configuration",
            service.set_context_regexes,
            CONTEXT_NAME,
            json.dumps(INCLUDE_REGEXES),
            json.dumps(EXCLUDE_REGEXES),
        )

        # Add additional regexes after bulk configuration.
        run_step(
            "07",
            "Add another inclusion regex",
            service.include_in_context,
            CONTEXT_NAME,
            ADDITIONAL_INCLUDE_REGEX,
        )

        run_step(
            "08",
            "Add another exclusion regex",
            service.exclude_from_context,
            CONTEXT_NAME,
            ADDITIONAL_EXCLUDE_REGEX,
        )

        # ====================================================
        # 5. VERIFY REGEX CONFIGURATION
        # ====================================================

        included_regexes = run_step(
            "09",
            "Retrieve inclusion regexes",
            service.get_include_regexes,
            CONTEXT_NAME,
        )

        excluded_regexes = run_step(
            "10",
            "Retrieve exclusion regexes",
            service.get_exclude_regexes,
            CONTEXT_NAME,
        )

        print("\nInspect the responses above.")
        print("Expected inclusion patterns:")
        pprint(INCLUDE_REGEXES + [ADDITIONAL_INCLUDE_REGEX])

        print("\nExpected exclusion patterns:")
        pprint(EXCLUDE_REGEXES + [ADDITIONAL_EXCLUDE_REGEX])

        # ====================================================
        # 6. TECHNOLOGY OPERATIONS
        # ====================================================

        run_step(
            "11",
            "Include all available technologies",
            service.include_all_context_technologies,
            CONTEXT_NAME,
        )

        run_step(
            "12",
            "Exclude all available technologies",
            service.exclude_all_context_technologies,
            CONTEXT_NAME,
        )

        run_step(
            "13",
            "Include one specific technology",
            service.include_context_technologies,
            CONTEXT_NAME,
            technology_to_include,
        )

        run_step(
            "14",
            "Exclude a different specific technology",
            service.exclude_context_technologies,
            CONTEXT_NAME,
            technology_to_exclude,
        )

        # ====================================================
        # 7. VERIFY TECHNOLOGY CONFIGURATION
        # ====================================================

        included_technologies = run_step(
            "15",
            "Retrieve included technologies",
            service.get_included_technologies,
            CONTEXT_NAME,
        )

        excluded_technologies = run_step(
            "16",
            "Retrieve excluded technologies",
            service.get_excluded_technologies,
            CONTEXT_NAME,
        )

        print("\nExpected included technology:")
        print(technology_to_include)

        print("\nExpected excluded technology:")
        print(technology_to_exclude)

        # ====================================================
        # 8. CONTEXT CONFIGURATION
        # ====================================================

        run_step(
            "17",
            "Set context checking strategy to EACH_RESP",
            service.set_context_checking_strategy,
            CONTEXT_NAME,
            "EACH_RESP",
        )

        run_step(
            "18",
            "Set context out of scope",
            service.set_context_in_scope,
            CONTEXT_NAME,
            "false",
        )

        run_step(
            "19",
            "Set context back in scope",
            service.set_context_in_scope,
            CONTEXT_NAME,
            "true",
        )

        # ====================================================
        # 9. RETRIEVE CONTEXT INFORMATION
        # ====================================================

        context_details = run_step(
            "20",
            "Retrieve complete context information",
            service.get_context,
            CONTEXT_NAME,
        )

        context_urls = run_step(
            "21",
            "Retrieve URLs belonging to context",
            service.list_context_urls,
            CONTEXT_NAME,
        )

        verify(
            context_details.get("name") == CONTEXT_NAME,
            "Retrieved context name matches the created context.",
        )

        verify(
            context_details.get("inScope") == "true",
            "Context is currently in scope.",
        )

        # ====================================================
        # 10. EXPORT CONTEXT
        # ====================================================

        run_step(
            "22",
            "Export context to disk",
            service.export_context,
            CONTEXT_NAME,
            EXPORT_PATH,
        )

        verify(
            os.path.isfile(EXPORT_PATH),
            "Context export file exists on disk.",
        )

        verify(
            os.path.getsize(EXPORT_PATH) > 0,
            "Context export file is not empty.",
        )

        print("\nExport file size:", os.path.getsize(EXPORT_PATH), "bytes")

        # ====================================================
        # 11. REMOVE CONTEXT
        # ====================================================

        run_step(
            "23",
            "Remove temporary context",
            service.remove_context,
            CONTEXT_NAME,
        )

        context_created = False

        contexts_after_removal = run_step(
            "24",
            "List contexts after removal",
            service.list_contexts,
        )

        verify(
            CONTEXT_NAME not in contexts_after_removal,
            "Removed context no longer exists.",
        )

        # ====================================================
        # 12. IMPORT CONTEXT
        # ====================================================

        run_step(
            "25",
            "Import exported context",
            service.import_context,
            EXPORT_PATH,
        )

        context_created = True

        contexts_after_import = run_step(
            "26",
            "List contexts after import",
            service.list_contexts,
        )

        verify(
            CONTEXT_NAME in contexts_after_import,
            "Imported context exists in ZAP.",
        )

        # ====================================================
        # 13. VERIFY IMPORTED CONFIGURATION
        # ====================================================

        imported_context = run_step(
            "27",
            "Retrieve imported context",
            service.get_context,
            CONTEXT_NAME,
        )

        verify(
            imported_context.get("name") == CONTEXT_NAME,
            "Imported context has the expected name.",
        )

        run_step(
            "28",
            "Retrieve imported inclusion regexes",
            service.get_include_regexes,
            CONTEXT_NAME,
        )

        run_step(
            "29",
            "Retrieve imported exclusion regexes",
            service.get_exclude_regexes,
            CONTEXT_NAME,
        )

        run_step(
            "30",
            "Retrieve imported included technologies",
            service.get_included_technologies,
            CONTEXT_NAME,
        )

        run_step(
            "31",
            "Retrieve imported excluded technologies",
            service.get_excluded_technologies,
            CONTEXT_NAME,
        )

        print_separator()
        print("ALL CONTEXT API TESTS COMPLETED SUCCESSFULLY")
        print_separator()

    finally:

        # ====================================================
        # CLEANUP
        # ====================================================

        print_separator()
        print("CLEANUP")
        print_separator()

        try:
            if context_created:
                print("Removing temporary test context...")

                service.remove_context(CONTEXT_NAME)

                print("Temporary context removed successfully.")

            else:
                print("No temporary context remains to remove.")

        except Exception as exc:
            print("WARNING: Context cleanup failed.")
            print(f"Reason: {exc}")

        try:
            if os.path.isfile(EXPORT_PATH):
                os.remove(EXPORT_PATH)
                print("Temporary export file removed.")

        except OSError as exc:
            print(f"WARNING: Could not remove export file: {exc}")

        print("\nTest execution finished.")


if __name__ == "__main__":
    main()
