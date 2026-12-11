from functools import lru_cache
from pathlib import Path
from typing import List
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BACKEND_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Prachina Kannada API"
    api_v1_prefix: str = "/api/v1"
    api_version: str = "1.0.0"
    environment: str = "development"
    log_level: str = "INFO"

    cors_origins_raw: str = Field(
        default="http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173",
        alias="CORS_ORIGINS",
    )
    cors_origin_regex: str = Field(
        default=r"^https://.*\.run\.app$",
        alias="CORS_ORIGIN_REGEX",
    )

    database_url: str = Field(
        default=f"sqlite:///{(BACKEND_ROOT / 'storage' / 'prachina_kannada.db').as_posix()}",
        alias="DATABASE_URL",
    )

    max_upload_size_mb: int = Field(default=15, alias="MAX_UPLOAD_SIZE_MB")
    upload_retention_hours: int = Field(default=72, alias="UPLOAD_RETENTION_HOURS")
    storage_dir_raw: str = Field(default=str(BACKEND_ROOT / "storage"), alias="STORAGE_DIR")

    rate_limit_per_minute: int = Field(default=60, alias="RATE_LIMIT_PER_MINUTE")

    ocr_provider: str = Field(default="gemini_experimental", alias="OCR_PROVIDER")
    custom_ocr_model_path: str = Field(default="", alias="CUSTOM_OCR_MODEL_PATH")
    custom_ocr_framework: str = Field(default="onnx", alias="CUSTOM_OCR_FRAMEWORK")

    gemini_api_key: str = Field(default="", alias="GEMINI_API_KEY")
    gemini_model: str = Field(default="gemini-4-hydrogen", alias="GEMINI_MODEL")
    gemini_fallback_model: str = Field(default="gemini-3.8-flash", alias="GEMINI_FALLBACK_MODEL")
    gemini_secondary_fallback_model: str = Field(
        default="gemini-3.5-flash-lite",
        alias="GEMINI_SECONDARY_FALLBACK_MODEL",
    )
    gemini_max_retries: int = Field(default=2, alias="GEMINI_MAX_RETRIES")
    gemini_retry_base_delay_seconds: float = Field(
        default=0.5,
        alias="GEMINI_RETRY_BASE_DELAY_SECONDS",
    )
    gemini_retry_max_delay_seconds: float = Field(
        default=2.5,
        alias="GEMINI_RETRY_MAX_DELAY_SECONDS",
    )
    gemini_model_cooldown_seconds: float = Field(
        default=120.0,
        alias="GEMINI_MODEL_COOLDOWN_SECONDS",
    )

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.cors_origins_raw.split(",") if o.strip()]

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024

    @property
    def storage_dir(self) -> Path:
        p = Path(self.storage_dir_raw)
        if not p.is_absolute():
            p = (BACKEND_ROOT / p).resolve()
        return p

    @property
    def uploads_dir(self) -> Path:
        return self.storage_dir / "uploads"

    @property
    def processed_dir(self) -> Path:
        return self.storage_dir / "processed"

    @property
    def exports_dir(self) -> Path:
        return self.storage_dir / "exports"

    def ensure_directories(self) -> None:
        self.storage_dir.mkdir(parents=True, exist_ok=True)
        self.uploads_dir.mkdir(parents=True, exist_ok=True)
        self.processed_dir.mkdir(parents=True, exist_ok=True)
        self.exports_dir.mkdir(parents=True, exist_ok=True)


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    settings.ensure_directories()
    return settings
