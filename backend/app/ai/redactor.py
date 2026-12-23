from __future__ import annotations

import re

_REDACTION_RULES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"(?i)bearer\s+[A-Za-z0-9\-._~+/]+=*"), "Bearer [REDACTED]"),
    (re.compile(r"(?i)(api[_-]?key|token|secret|password)\s*[:=]\s*[^\s,;\"']+"), r"\1=[REDACTED]"),
]


def redact_evidence(text: str) -> str:
    cleaned = text
    for pattern, repl in _REDACTION_RULES:
        cleaned = pattern.sub(repl, cleaned)
    return cleaned


def wrap_untrusted_content(label: str, content: str) -> str:
    safe_content = redact_evidence(content)
    return f"<untrusted_{label}>\n{safe_content}\n</untrusted_{label}>"