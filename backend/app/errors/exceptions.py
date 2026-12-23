from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class ErrorSpec:
    code: str
    http_status: int
    category: str
    source: str
    retryable: bool
    message: str
    doc_slug: str


class AppError(Exception):
    """Canonical application error backed by an ErrorSpec."""

    def __init__(
        self,
        spec: ErrorSpec,
        *,
        message: str | None = None,
        details: dict[str, Any] | None = None,
        upstream: dict[str, Any] | None = None,
        cause: BaseException | None = None,
    ) -> None:
        self.spec = spec
        self.message = message if message is not None else spec.message
        self.details = dict(details) if details else {}
        self.upstream = dict(upstream) if upstream else {}

        if cause is not None:
            self.__cause__ = cause

        super().__init__(self.message)

    @property
    def code(self) -> str:
        return self.spec.code

    @property
    def http_status(self) -> int:
        return self.spec.http_status

    @property
    def category(self) -> str:
        return self.spec.category

    @property
    def source(self) -> str:
        return self.spec.source

    @property
    def retryable(self) -> bool:
        return self.spec.retryable

    @property
    def doc_slug(self) -> str:
        return self.spec.doc_slug