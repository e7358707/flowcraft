"""
settings.py — Configuración central de FlowCraft.
Un solo lugar para todas las variables de entorno.
Importar desde aquí en todos los módulos.
"""

import os
from functools import lru_cache
from pathlib import Path

# Carga .env si existe (desarrollo local)
_env_file = Path(__file__).parent / ".env"
if _env_file.exists():
    from dotenv import load_dotenv
    load_dotenv(_env_file)


class Settings:
    # Core
    DB_PATH:        str = os.getenv("FLOWCRAFT_DB",       "flowcraft.db")
    BASE_URL:       str = os.getenv("FLOWCRAFT_BASE_URL", "http://localhost:8000")
    CORS_ORIGINS:   str = os.getenv("CORS_ORIGINS",       "http://localhost:5173,http://localhost:3000")
    ENV:            str = os.getenv("FLOWCRAFT_ENV", os.getenv("ENV", "development")).lower()

    # Auth
    JWT_SECRET:     str = os.getenv("JWT_SECRET",                    "change-me-before-deploying")
    ACCESS_EXPIRE:  int = int(os.getenv("JWT_ACCESS_EXPIRE_MINUTES", "1440"))
    REFRESH_EXPIRE: int = int(os.getenv("JWT_REFRESH_EXPIRE_DAYS",   "30"))
    INVITE_CODE:    str = os.getenv("INVITE_CODE", "")
    GOOGLE_CLIENT_ID:     str = os.getenv("GOOGLE_CLIENT_ID", "")
    GOOGLE_CLIENT_SECRET: str = os.getenv("GOOGLE_CLIENT_SECRET", "")

    # Content bot
    CONTENT_BOT_PATH: str = os.getenv("CONTENT_BOT_PATH", "../content_bot")

    # Runtime controls
    RATE_LIMIT_WINDOW_SECONDS:      int = int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60"))
    RATE_LIMIT_MAX_REQUESTS:        int = int(os.getenv("RATE_LIMIT_MAX_REQUESTS", "300"))
    RATE_LIMIT_LOGIN_MAX_REQUESTS:  int = int(os.getenv("RATE_LIMIT_LOGIN_MAX_REQUESTS", "10"))
    RATE_LIMIT_RUN_MAX_REQUESTS:    int = int(os.getenv("RATE_LIMIT_RUN_MAX_REQUESTS", "30"))
    MAX_CONCURRENT_RUNS:            int = int(os.getenv("MAX_CONCURRENT_RUNS", "10"))

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
