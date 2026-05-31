"""
connectors/vault.py — Almacén cifrado de credenciales.

Cifrado: AES-256-GCM via biblioteca `cryptography`.
Si no está instalada, lanza un error claro en lugar de silenciosamente usar XOR.

Instalar: pip install cryptography
"""

import os, json, sqlite3
from typing import Optional

try:
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    from cryptography.hazmat.primitives import hashes
    HAS_CRYPTO = True
except ImportError:
    HAS_CRYPTO = False

from settings import settings
from ai_providers import AI_PROVIDERS, ai_provider_credential_targets, normalize_ai_provider_id

_SALT = b"flowcraft-vault-v1"


def _require_crypto():
    if not HAS_CRYPTO:
        raise RuntimeError(
            "La biblioteca 'cryptography' no está instalada.\n"
            "Ejecuta: pip install cryptography"
        )


def _derive_key(user_id: int) -> bytes:
    """Deriva una clave AES-256 única por usuario usando PBKDF2-SHA256."""
    _require_crypto()
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=_SALT,
        iterations=260_000,
    )
    return kdf.derive(f"{settings.JWT_SECRET}:{user_id}".encode())


def _encrypt(data: bytes, key: bytes) -> bytes:
    """AES-256-GCM. Prepend 12-byte nonce al ciphertext."""
    aesgcm = AESGCM(key)
    nonce  = os.urandom(12)
    return nonce + aesgcm.encrypt(nonce, data, None)


def _decrypt(token: bytes, key: bytes) -> bytes:
    """AES-256-GCM. Extrae nonce del primer bloque."""
    aesgcm = AESGCM(key)
    return aesgcm.decrypt(token[:12], token[12:], None)


# ── DB ────────────────────────────────────────────────────────────────────────

def _conn():
    c = sqlite3.connect(settings.DB_PATH, timeout=10, check_same_thread=False)
    c.execute("PRAGMA journal_mode=WAL")
    c.execute("PRAGMA synchronous=NORMAL")
    c.execute("PRAGMA busy_timeout=10000")
    c.row_factory = sqlite3.Row
    return c


def _normalize_lookup_value(value: str) -> str:
    return str(value or "").strip().lower()


def _credential_target_candidates(connector_id: str) -> list[str]:
    raw = _normalize_lookup_value(connector_id)
    if not raw:
        return []
    if normalize_ai_provider_id(raw) in AI_PROVIDERS:
        return ai_provider_credential_targets(raw)
    return [raw]


def _find_credential_row(c: sqlite3.Connection, user_id: int, connector_id: str, name: str, columns: str):
    exact = c.execute(
        f"SELECT id, {columns} FROM credentials WHERE user_id=? AND connector_id=? AND name=?",
        (user_id, connector_id, name),
    ).fetchone()
    if exact:
        return exact

    targets = _credential_target_candidates(connector_id)
    if not targets:
        return None
    placeholders = ",".join("?" for _ in targets)
    rows = c.execute(
        f"SELECT id, connector_id, name, {columns} FROM credentials "
        f"WHERE user_id=? AND lower(trim(connector_id)) IN ({placeholders}) "
        "AND lower(trim(name))=?",
        (user_id, *targets, _normalize_lookup_value(name)),
    ).fetchall()
    if not rows:
        return None

    exact_name = str(name or "").strip()
    return min(
        rows,
        key=lambda row: (
            targets.index(_normalize_lookup_value(row["connector_id"])),
            0 if str(row["name"]).strip() == exact_name else 1,
            int(row["id"]),
        ),
    )


def init_vault_db():
    with _conn() as c:
        c.execute("""
            CREATE TABLE IF NOT EXISTS credentials (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id      INTEGER NOT NULL,
                connector_id TEXT NOT NULL,
                name         TEXT NOT NULL,
                data_enc     BLOB NOT NULL,
                created_at   TEXT DEFAULT (datetime('now')),
                updated_at   TEXT DEFAULT (datetime('now')),
                UNIQUE(user_id, connector_id, name)
            )
        """)


# ── Public API ────────────────────────────────────────────────────────────────

def save_credential(user_id: int, connector_id: str, name: str, data: dict) -> dict:
    _require_crypto()
    key = _derive_key(user_id)
    enc = _encrypt(json.dumps(data).encode(), key)
    with _conn() as c:
        c.execute("""
            INSERT INTO credentials (user_id, connector_id, name, data_enc, updated_at)
            VALUES (?, ?, ?, ?, datetime('now'))
            ON CONFLICT(user_id, connector_id, name)
            DO UPDATE SET data_enc=excluded.data_enc, updated_at=excluded.updated_at
        """, (user_id, connector_id, name, enc))
    return get_credential_meta(user_id, connector_id, name)


def resolve_credential(user_id: int, connector_id: str, name: str) -> dict:
    _require_crypto()
    with _conn() as c:
        row = _find_credential_row(c, user_id, connector_id, name, "data_enc")
    if not row:
        raise ValueError(f"Credencial '{name}' no encontrada para conector '{connector_id}'")
    return json.loads(_decrypt(bytes(row["data_enc"]), _derive_key(user_id)))


def get_credential(user_id: int, connector_id: str, name: str) -> dict:
    return resolve_credential(user_id, connector_id, name)


def get_credential_meta(user_id: int, connector_id: str, name: str) -> Optional[dict]:
    with _conn() as c:
        row = _find_credential_row(c, user_id, connector_id, name, "connector_id, name, created_at, updated_at")
    return dict(row) if row else None


def list_credentials(user_id: int, connector_id: str = None) -> list[dict]:
    with _conn() as c:
        if connector_id:
            targets = _credential_target_candidates(connector_id)
            if not targets:
                return []
            placeholders = ",".join("?" for _ in targets)
            rows = c.execute(
                "SELECT id, connector_id, name, created_at, updated_at FROM credentials "
                f"WHERE user_id=? AND lower(trim(connector_id)) IN ({placeholders}) "
                "ORDER BY connector_id, name",
                (user_id, *targets),
            ).fetchall()
        else:
            rows = c.execute(
                "SELECT id, connector_id, name, created_at, updated_at FROM credentials "
                "WHERE user_id=?", (user_id,)
            ).fetchall()
    return [dict(r) for r in rows]


def delete_credential(user_id: int, connector_id: str, name: str):
    with _conn() as c:
        row = _find_credential_row(c, user_id, connector_id, name, "connector_id, name")
        if row:
            c.execute("DELETE FROM credentials WHERE id=?", (row["id"],))


def delete_connector_credentials(user_id: int, connector_id: str, include_server_config: bool = False) -> int:
    with _conn() as c:
        targets = _credential_target_candidates(connector_id)
        if not targets:
            return 0
        placeholders = ",".join("?" for _ in targets)
        if include_server_config:
            cur = c.execute(
                f"DELETE FROM credentials WHERE user_id=? AND lower(trim(connector_id)) IN ({placeholders})",
                (user_id, *targets),
            )
        else:
            cur = c.execute(
                f"DELETE FROM credentials WHERE user_id=? AND lower(trim(connector_id)) IN ({placeholders}) "
                "AND name <> ?",
                (user_id, *targets, "server_config"),
            )
        return cur.rowcount
