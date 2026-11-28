from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    env: str = "development"
    debug: bool = True
    host: str = "0.0.0.0"
    port: int = 8000
    frontend_url: str = "http://localhost:5173"

    whisper_model_size: str = "small"
    whisper_device: str = "cpu"
    whisper_compute_type: str = "int8"
    model_cache_dir: str = "./models_cache"

    database_url: str = "sqlite+aiosqlite:///./swayam.db"

    sarvam_api_key: str | None = None
    openai_api_key: str | None = None
    anthropic_api_key: str | None = None
    llm_provider: str = "none"

    max_audio_size_mb: int = 25
    max_document_size_mb: int = 10
    allowed_audio_types: list[str] = ["audio/wav", "audio/webm", "audio/ogg", "audio/mp4"]
    allowed_document_types: list[str] = ["application/pdf", "text/plain", "image/png", "image/jpeg"]

    model_config = {"env_prefix": "SWAYAM_", "env_file": ".env", "extra": "ignore"}

    @property
    def model_cache_path(self) -> Path:
        p = Path(self.model_cache_dir)
        p.mkdir(parents=True, exist_ok=True)
        return p


settings = Settings()
