"""
startup_check.py - Validate the runtime environment before serving traffic.
"""

import logging
import os
import sys


logger = logging.getLogger(__name__)


def check():
    errors = []
    warnings = []

    jwt_secret = os.getenv("JWT_SECRET", "")
    insecure_defaults = {
        "change-me-before-deploying",
        "flowcraft-change-in-production",
        "change-this-before-deploying-min-32-chars",
        "",
    }
    if jwt_secret in insecure_defaults:
        errors.append(
            "JWT_SECRET no esta configurado o usa el valor por default. "
            "Genera uno con: python3 -c \"import secrets; print(secrets.token_hex(32))\""
        )
    elif len(jwt_secret) < 32:
        warnings.append("JWT_SECRET tiene menos de 32 caracteres; considera uno mas largo.")

    try:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM  # noqa: F401
    except ImportError:
        errors.append("La biblioteca 'cryptography' no esta instalada. Instala con: pip install cryptography")

    base_url = os.getenv("FLOWCRAFT_BASE_URL", "http://localhost:8000")
    if base_url.startswith("http://") and "localhost" not in base_url and "127.0.0.1" not in base_url:
        warnings.append("FLOWCRAFT_BASE_URL usa HTTP sin TLS; configura HTTPS para produccion.")

    db_path = os.getenv("FLOWCRAFT_DB", "flowcraft.db")
    db_dir = os.path.dirname(os.path.abspath(db_path)) or "."
    if not os.access(db_dir, os.W_OK):
        errors.append(f"El directorio de la base de datos no tiene permisos de escritura: {db_dir}")

    cors = os.getenv("CORS_ORIGINS", "http://localhost:5173")
    if "*" in cors:
        warnings.append("CORS_ORIGINS contiene '*'; en produccion especifica dominios exactos.")

    if sys.version_info < (3, 10):
        warnings.append(f"Python {sys.version_info.major}.{sys.version_info.minor} detectado; requiere 3.10+.")

    if warnings:
        logger.warning("startup_config_warnings", extra={"warnings": warnings})

    if errors:
        logger.error("startup_config_errors", extra={"errors": errors})
        raise RuntimeError(
            f"Configuracion invalida ({len(errors)} error{'es' if len(errors) > 1 else ''}). "
            "Revisa los logs y corrige el archivo .env"
        )

    logger.info("startup_environment_ok", extra={"warnings": warnings})
