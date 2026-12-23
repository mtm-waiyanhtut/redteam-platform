
from __future__ import annotations

import json
import os
from pathlib import Path
from uuid import uuid4

import pytest
from zapv2 import ZAPv2

from app.engines.zap_nuclei.zap.services.context_service import (
    ZapContextService,
)


# ============================================================
# FIXTURES
# ============================================================

@pytest.fixture(scope="module")
def zap_service() -> ZapContextService:
    api_key = os.getenv("ZAP_API_KEY")
    zap_address = os.getenv(
        "ZAP_ADDRESS",
        "https://127.0.0.1:8082",
    )

    if not api_key:
        pytest.skip("ZAP_API_KEY environment variable is not configured.")

    zap = ZAPv2(
        apikey=api_key,
        proxies={
            "http": zap_address,
            "https": zap_address,
        },
    )

    return ZapContextService(zap)


# ============================================================
# TEST UTILITIES
# ============================================================

def run_step(number: int, description: str, operation, *args, **kwargs):
    print(f"\n{'=' * 70}")
    print(f"STEP {number}: {description}")
    print("-" * 70)

    if args:
        print("Arguments:", args)

    if kwargs:
        print("Keyword arguments:", kwargs)

    print("Executing...")

    result = operation(*args, **kwargs)

    print("Response:", result)
    print(f"STEP {number}: PASSED")

    return result


# ============================================================
# INTEGRATION TEST
# ============================================================

def test_context_service_all_api_operations(
    zap_service: ZapContextService,
    tmp_path: Path,
) -> None:

    context_name = f"pytest-context-{uuid4().hex[:8]}"
    export_path = str(tmp_path / f"{context_name}.context")

    context_created = False

    include_regexes = [
        r"https://example\.com/api/.*",
        r"https://example\.com/dashboard/.*",
    ]

    exclude_regexes = [
        r"https://example\.com/api/logout.*",
        r"https://example\.com/api/admin/.*",
    ]

    additional_include = r"https://example\.com/profile/.*"
    additional_exclude = r"https://example\.com/profile/delete.*"

    print("\n")
    print("=" * 70)
    print("ZAP CONTEXT SERVICE - INTEGRATION TEST")
    print("=" * 70)
    print("Context:", context_name)
    print("Export:", export_path)

    try:

        # ----------------------------------------------------
        # 1. GENERAL VIEWS
        # ----------------------------------------------------

        existing_contexts = run_step(
            1,
            "List existing contexts",
            zap_service.list_contexts,
        )

        technologies = run_step(
            2,
            "List available technologies",
            zap_service.list_technologies,
        )

        assert isinstance(existing_contexts, list)
        assert isinstance(technologies, list)

        assert "Db.MySQL" in technologies
        assert "Language.PHP" in technologies

        # ----------------------------------------------------
        # 2. CREATE CONTEXT
        # ----------------------------------------------------

        context_id = run_step(
            3,
            "Create context",
            zap_service.create_context,
            context_name,
        )

        context_created = True

        assert context_id is not None

        # ----------------------------------------------------
        # 3. INDIVIDUAL REGEX OPERATIONS
        # ----------------------------------------------------

        run_step(
            4,
            "Include URL regex",
            zap_service.include_in_context,
            context_name,
            include_regexes[0],
        )

        run_step(
            5,
            "Exclude URL regex",
            zap_service.exclude_from_context,
            context_name,
            exclude_regexes[0],
        )

        # ----------------------------------------------------
        # 4. BULK REGEX CONFIGURATION
        # ----------------------------------------------------

        run_step(
            6,
            "Set inclusion and exclusion regexes",
            zap_service.set_context_regexes,
            context_name,
            json.dumps(include_regexes),
            json.dumps(exclude_regexes),
        )

        run_step(
            7,
            "Add another inclusion regex",
            zap_service.include_in_context,
            context_name,
            additional_include,
        )

        run_step(
            8,
            "Add another exclusion regex",
            zap_service.exclude_from_context,
            context_name,
            additional_exclude,
        )

        # ----------------------------------------------------
        # 5. VERIFY REGEX CONFIGURATION
        # ----------------------------------------------------

        included_regexes = run_step(
            9,
            "Retrieve inclusion regexes",
            zap_service.get_include_regexes,
            context_name,
        )

        excluded_regexes = run_step(
            10,
            "Retrieve exclusion regexes",
            zap_service.get_exclude_regexes,
            context_name,
        )

        assert all(
            regex in included_regexes
            for regex in include_regexes + [additional_include]
        )

        assert all(
            regex in excluded_regexes
            for regex in exclude_regexes + [additional_exclude]
        )

        # ----------------------------------------------------
        # 6. TECHNOLOGY OPERATIONS
        # ----------------------------------------------------

        run_step(
            11,
            "Include all technologies",
            zap_service.include_all_context_technologies,
            context_name,
        )

        run_step(
            12,
            "Exclude all technologies",
            zap_service.exclude_all_context_technologies,
            context_name,
        )

        run_step(
            13,
            "Include Db.MySQL",
            zap_service.include_context_technologies,
            context_name,
            "Db.MySQL",
        )

        run_step(
            14,
            "Exclude Language.PHP",
            zap_service.exclude_context_technologies,
            context_name,
            "Language.PHP",
        )

        # ----------------------------------------------------
        # 7. VERIFY TECHNOLOGY CONFIGURATION
        # ----------------------------------------------------

        included_technologies = run_step(
            15,
            "Retrieve included technologies",
            zap_service.get_included_technologies,
            context_name,
        )

        excluded_technologies = run_step(
            16,
            "Retrieve excluded technologies",
            zap_service.get_excluded_technologies,
            context_name,
        )

        assert "Db.MySQL" in included_technologies
        assert "Language.PHP" in excluded_technologies

        # ----------------------------------------------------
        # 8. CONTEXT CONFIGURATION
        # ----------------------------------------------------

        run_step(
            17,
            "Set checking strategy",
            zap_service.set_context_checking_strategy,
            context_name,
            "EACH_RESP",
        )

        run_step(
            18,
            "Set context out of scope",
            zap_service.set_context_in_scope,
            context_name,
            "false",
        )

        context = run_step(
            19,
            "Set context in scope",
            zap_service.set_context_in_scope,
            context_name,
            "true",
        )

        # ----------------------------------------------------
        # 9. CONTEXT INFORMATION
        # ----------------------------------------------------

        context = run_step(
            20,
            "Retrieve context",
            zap_service.get_context,
            context_name,
        )

        urls = run_step(
            21,
            "Retrieve context URLs",
            zap_service.list_context_urls,
            context_name,
        )

        assert context["name"] == context_name
        assert context["inScope"] == "true"

        # ----------------------------------------------------
        # 10. EXPORT CONTEXT
        # ----------------------------------------------------

        run_step(
            22,
            "Export context",
            zap_service.export_context,
            context_name,
            export_path,
        )

        assert os.path.isfile(export_path)
        assert os.path.getsize(export_path) > 0

        print("Export file size:", os.path.getsize(export_path), "bytes")

        # ----------------------------------------------------
        # 11. REMOVE CONTEXT
        # ----------------------------------------------------

        run_step(
            23,
            "Remove context",
            zap_service.remove_context,
            context_name,
        )

        context_created = False

        contexts = run_step(
            24,
            "Verify context removal",
            zap_service.list_contexts,
        )

        assert context_name not in contexts

        # ----------------------------------------------------
        # 12. IMPORT CONTEXT
        # ----------------------------------------------------

        run_step(
            25,
            "Import context",
            zap_service.import_context,
            export_path,
        )

        context_created = True

        contexts = run_step(
            26,
            "Verify imported context",
            zap_service.list_contexts,
        )

        assert context_name in contexts

        # ----------------------------------------------------
        # 13. VERIFY IMPORTED CONFIGURATION
        # ----------------------------------------------------

        imported_context = run_step(
            27,
            "Retrieve imported context",
            zap_service.get_context,
            context_name,
        )

        assert imported_context["name"] == context_name

        imported_includes = run_step(
            28,
            "Retrieve imported inclusion regexes",
            zap_service.get_include_regexes,
            context_name,
        )

        imported_excludes = run_step(
            29,
            "Retrieve imported exclusion regexes",
            zap_service.get_exclude_regexes,
            context_name,
        )

        imported_included_technologies = run_step(
            30,
            "Retrieve imported included technologies",
            zap_service.get_included_technologies,
            context_name,
        )

        imported_excluded_technologies = run_step(
            31,
            "Retrieve imported excluded technologies",
            zap_service.get_excluded_technologies,
            context_name,
        )

        assert all(
            regex in imported_includes
            for regex in include_regexes + [additional_include]
        )

        assert all(
            regex in imported_excludes
            for regex in exclude_regexes + [additional_exclude]
        )

        assert "Db.MySQL" in imported_included_technologies
        assert "Language.PHP" in imported_excluded_technologies

        print("\n")
        print("=" * 70)
        print("ALL ZAP CONTEXT INTEGRATION TESTS PASSED")
        print("=" * 70)

    finally:

        # ----------------------------------------------------
        # CLEANUP
        # ----------------------------------------------------

        print("\nCLEANUP")
        print("-" * 70)

        if context_created:
            try:
                print("Removing temporary context:", context_name)

                zap_service.remove_context(context_name)

                print("Temporary context removed.")

            except Exception as exc:
                pytest.fail(
                    f"Failed to clean up temporary context "
                    f"{context_name}: {exc}"
                )
        else:
            print("No temporary context to remove.")

        print("Integration test finished.")
