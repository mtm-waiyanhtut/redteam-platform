from __future__ import annotations

from urllib.parse import quote


def build_error_doc_url(doc_slug: str, base_url: str = "https://docs.local/errors") -> str | None:
    clean_slug = quote(doc_slug.strip("/"), safe="/-")
    if not clean_slug:
        return None
    clean_base = base_url.strip().rstrip("/")
    if not clean_base:
        return None
    return f"{clean_base}/{clean_slug}"