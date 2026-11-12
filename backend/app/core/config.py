import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
DEFAULT_DB_PATH = (BACKEND_DIR / "system_design.db").as_posix()

class Settings(BaseSettings):
    PROJECT_NAME: str = "System Design 30-Day Tracker"
    API_V1_STR: str = "/api"
    
    # Database config: default to local sqlite if POSTGRES_URL not set, or seamlessly use Postgres
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        f"sqlite:///{DEFAULT_DB_PATH}"
    )
    
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:8080",
        "*"
    ]
    
    DEFAULT_TIMEZONE: str = "Asia/Kolkata"
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "system-design-tracker-super-secret-jwt-key-2024")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=True,
        extra="ignore"
    )

settings = Settings()
