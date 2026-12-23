from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BACKEND_DIR / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ENV_FILE if ENV_FILE.is_file() else None,
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    # Application
    app_name: str = "RedTeam Platform API"
    app_env: Literal["development", "testing", "production"] = "development"
    debug: bool = False
    api_v1_prefix: str = "/api/v1"
    log_level: str = "INFO"
    error_docs_base_url: str = "https://docs.local/errors"

    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:5173"])
    cors_allow_methods: list[str] = Field(
        default_factory=lambda: ["GET", "POST", "PUT", "PATCH", "DELETE"]
    )
    cors_allow_headers: list[str] = Field(
        default_factory=lambda: ["Authorization", "Content-Type", "X-Request-ID"]
    )

    # Database
    database_url: str = (
        "postgresql+psycopg://redteam_user:change_me@127.0.0.1:5432/redteam_db"
    )

    # Auth & Security
    jwt_secret: str = "change-me-dev-secret"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = Field(default=60, gt=0)
    encryption_key: str = ""
    oidc_issuer_url: str = ""
    oidc_client_id: str = ""
    oidc_client_secret: str = ""

    # Storage & Artifacts
    evidence_dir: Path = BACKEND_DIR / "var" / "evidence"
    artifacts_dir: Path = BACKEND_DIR / "var" / "artifacts"
    logs_dir: Path = BACKEND_DIR / "var" / "logs"

    # LLM / AI Triage
    llm_provider: Literal["openai", "anthropic", "openai_compatible"] = "openai_compatible"
    llm_base_url: str = ""
    llm_api_key: str = ""
    llm_model: str = ""

    # Rate Limiting
    rate_limit_enabled: bool = True
    rate_limit_rpm: int = Field(default=120, gt=0)

    # Scan configuration
    default_http_timeout_sec: float = Field(default=30.0, gt=0)
    default_scan_timeout_sec: int = Field(default=900, gt=0)
    default_rate_limit_rps: int = Field(default=10, gt=0)
    default_max_concurrent_scans: int = Field(default=2, gt=0)

    # OWASP ZAP
    zap_binary_path: str = "zap.bat"
    zap_base_url: str = "http://127.0.0.1:8080"
    zap_host: str = "127.0.0.1"
    zap_port: int = Field(default=8080, ge=1, le=65535)
    zap_api_key: str = "change-me-local-zap-key"
    zap_startup_timeout_sec: int = Field(default=60, gt=0)

    # Nuclei
    nuclei_binary_path: str = "nuclei"
    nuclei_templates_dir: str = ""

    # Redis / Celery
    redis_url: str = "redis://127.0.0.1:6379/0"
    celery_broker_url: str = "redis://127.0.0.1:6379/0"
    celery_result_backend: str = "redis://127.0.0.1:6379/1"

    @model_validator(mode="after")
    def validate_production_settings(self) -> "Settings":
        if self.app_env == "production":
            errors: list[str] = []
            if self.debug:
                errors.append("DEBUG must be false in production.")
            if not self.encryption_key:
                errors.append("ENCRYPTION_KEY is required in production.")
            if self.jwt_secret == "change-me-dev-secret" or len(self.jwt_secret) < 32:
                errors.append("JWT_SECRET must be changed and at least 32 chars in production.")
            if self.zap_api_key == "change-me-local-zap-key":
                errors.append("A secure ZAP API key is required in production.")
            if "change_me" in self.database_url:
                errors.append("Configure a production database URL.")
            if "*" in self.cors_origins:
                errors.append("Wildcard CORS origins are not allowed in production.")
            if errors:
                raise ValueError("; ".join(errors))
        return self


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()