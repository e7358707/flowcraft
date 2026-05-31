"""
auth.py — JWT sin dependencias externas.
Importa settings desde settings.py — sin duplicar DB_PATH ni JWT_SECRET.
"""

import os, sqlite3, hashlib, hmac, base64, json, secrets, time
from datetime import datetime, timedelta, timezone
from typing import Optional
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, HTTPException, Depends, Request, Response
from fastapi.responses import RedirectResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel

from settings import settings

router = APIRouter(prefix="/auth", tags=["auth"])
bearer = HTTPBearer(auto_error=False)
ACCESS_COOKIE = "flowcraft_access"
REFRESH_COOKIE = "flowcraft_refresh"
GOOGLE_STATE_TTL = 600
_google_states: dict[str, float] = {}


# ── JWT ───────────────────────────────────────────────────────────────────────

def _b64e(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

def _b64d(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (4 - len(s) % 4))

def create_jwt(payload: dict, expires: timedelta) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    now = datetime.now(timezone.utc)
    body   = {**payload,
               "exp": (now + expires).timestamp(),
               "iat": now.timestamp()}
    parts  = [_b64e(json.dumps(header, separators=(",",":")).encode()),
               _b64e(json.dumps(body,   separators=(",",":")).encode())]
    sig    = hmac.new(settings.JWT_SECRET.encode(), ".".join(parts).encode(), hashlib.sha256).digest()
    return ".".join(parts + [_b64e(sig)])

def verify_jwt(token: str) -> dict:
    parts = token.split(".")
    if len(parts) != 3:
        raise ValueError("Token inválido")
    signing  = f"{parts[0]}.{parts[1]}"
    expected = hmac.new(settings.JWT_SECRET.encode(), signing.encode(), hashlib.sha256).digest()
    if not hmac.compare_digest(expected, _b64d(parts[2])):
        raise ValueError("Firma inválida")
    payload = json.loads(_b64d(parts[1]))
    if payload.get("exp", 0) < datetime.now(timezone.utc).timestamp():
        raise ValueError("Token expirado")
    return payload


# -- Cookies -----------------------------------------------------------------

def _cookie_secure() -> bool:
    return settings.BASE_URL.startswith("https://")

def _set_cookie(response: Response, name: str, value: str, max_age: int):
    response.set_cookie(
        name,
        value,
        max_age=max_age,
        httponly=True,
        secure=_cookie_secure(),
        samesite="lax",
        path="/",
    )

def _clear_auth_cookies(response: Response):
    response.delete_cookie(ACCESS_COOKIE, path="/")
    response.delete_cookie(REFRESH_COOKIE, path="/")

def _set_auth_cookies(response: Response, tokens: "TokenResponse"):
    _set_cookie(response, ACCESS_COOKIE, tokens.access_token, tokens.expires_in)
    _set_cookie(response, REFRESH_COOKIE, tokens.refresh_token, settings.REFRESH_EXPIRE * 86400)


# ── Passwords ─────────────────────────────────────────────────────────────────

def hash_password(pw: str) -> str:
    salt = os.urandom(16).hex()
    h    = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), 260_000)
    return f"{salt}:{h.hex()}"

def verify_password(pw: str, stored: str) -> bool:
    try:
        salt, h = stored.split(":")
        return hmac.compare_digest(
            hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), 260_000).hex(), h
        )
    except Exception:
        return False


# ── DB ────────────────────────────────────────────────────────────────────────

def _conn():
    c = sqlite3.connect(settings.DB_PATH, timeout=10, check_same_thread=False)
    c.execute("PRAGMA journal_mode=WAL")
    c.execute("PRAGMA synchronous=NORMAL")
    c.execute("PRAGMA busy_timeout=10000")
    c.row_factory = sqlite3.Row
    return c

def init_auth_db():
    with _conn() as c:
        c.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                username   TEXT UNIQUE NOT NULL,
                password   TEXT NOT NULL,
                created_at TEXT DEFAULT (datetime('now')),
                last_login TEXT
            )
        """)
        if c.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0:
            admin_password = os.getenv("FLOWCRAFT_ADMIN_PASSWORD", "")
            admin_username = os.getenv("FLOWCRAFT_ADMIN_USERNAME", "admin")
            if admin_password:
                c.execute("INSERT INTO users (username, password) VALUES (?,?)",
                          (admin_username, hash_password(admin_password)))
            elif getattr(settings, "ENV", "development").lower() in {"production", "prod"}:
                raise RuntimeError(
                    "No hay usuarios. Crea el primer usuario por CLI antes de iniciar en produccion."
                )
            else:
                c.execute("INSERT INTO users (username, password) VALUES (?,?)",
                          ("admin", hash_password("changeme")))


def create_initial_admin(username: str, password: str) -> dict:
    if len(password) < 12:
        raise ValueError("La contrasena inicial debe tener al menos 12 caracteres")
    with _conn() as c:
        c.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                username   TEXT UNIQUE NOT NULL,
                password   TEXT NOT NULL,
                created_at TEXT DEFAULT (datetime('now')),
                last_login TEXT
            )
        """)
        if c.execute("SELECT COUNT(*) FROM users").fetchone()[0] != 0:
            raise RuntimeError("Ya existe al menos un usuario")
        c.execute("INSERT INTO users (username, password) VALUES (?,?)",
                  (username, hash_password(password)))
    return get_user(username)

def get_user(username: str) -> Optional[dict]:
    with _conn() as c:
        r = c.execute("SELECT * FROM users WHERE username=?", (username,)).fetchone()
    return dict(r) if r else None

def create_user(username: str, password: str) -> dict:
    with _conn() as c:
        try:
            c.execute("INSERT INTO users (username, password) VALUES (?,?)",
                      (username, hash_password(password)))
        except sqlite3.IntegrityError:
            raise HTTPException(409, "El nombre de usuario ya existe")
    return get_user(username)

def touch_login(username: str):
    with _conn() as c:
        c.execute("UPDATE users SET last_login=datetime('now') WHERE username=?", (username,))

def list_users() -> list[dict]:
    with _conn() as c:
        rows = c.execute(
            "SELECT id, username, created_at, last_login FROM users ORDER BY id"
        ).fetchall()
    return [dict(r) for r in rows]

def delete_user_by_id(user_id: int):
    with _conn() as c:
        c.execute("DELETE FROM users WHERE id=?", (user_id,))

def update_password(user_id: int, new_hash: str):
    with _conn() as c:
        c.execute("UPDATE users SET password=? WHERE id=?", (new_hash, user_id))


# ── Dependency ────────────────────────────────────────────────────────────────

def get_current_user(
    request: Request,
    creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer),
) -> dict:
    try:
        token = creds.credentials if creds else request.cookies.get(ACCESS_COOKIE, "")
        if not token:
            raise HTTPException(401, "Token requerido")
        payload = verify_jwt(token)
        user    = get_user(payload["sub"])
        if not user:
            raise HTTPException(401, "Usuario no encontrado")
        return user
    except ValueError as e:
        raise HTTPException(401, str(e))


# ── Models ────────────────────────────────────────────────────────────────────

class AuthBody(BaseModel):
    username:    str
    password:    str
    invite_code: Optional[str] = None

class TokenResponse(BaseModel):
    access_token:  str
    refresh_token: str
    token_type:    str = "bearer"
    expires_in:    int
    username:      str


# ── Routes ────────────────────────────────────────────────────────────────────

def _tokens(username: str) -> TokenResponse:
    return TokenResponse(
        access_token  = create_jwt({"sub": username}, timedelta(minutes=settings.ACCESS_EXPIRE)),
        refresh_token = create_jwt({"sub": username, "type": "refresh"}, timedelta(days=settings.REFRESH_EXPIRE)),
        expires_in    = settings.ACCESS_EXPIRE * 60,
        username      = username,
    )

@router.post("/login", response_model=TokenResponse)
def login(body: AuthBody, response: Response):
    user = get_user(body.username)
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(401, "Credenciales incorrectas")
    touch_login(body.username)
    tokens = _tokens(body.username)
    _set_auth_cookies(response, tokens)
    return tokens

@router.post("/register", response_model=TokenResponse)
def register(body: AuthBody, response: Response):
    if settings.INVITE_CODE and body.invite_code != settings.INVITE_CODE:
        raise HTTPException(403, "Código de invitación inválido")
    if len(body.password) < 8:
        raise HTTPException(422, "La contraseña debe tener al menos 8 caracteres")
    create_user(body.username, body.password)
    tokens = _tokens(body.username)
    _set_auth_cookies(response, tokens)
    return tokens

@router.post("/refresh", response_model=TokenResponse)
def refresh(
    request: Request,
    response: Response,
    creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer),
):
    try:
        token = creds.credentials if creds else request.cookies.get(REFRESH_COOKIE, "")
        if not token:
            raise HTTPException(401, "Refresh token requerido")
        payload = verify_jwt(token)
        if payload.get("type") != "refresh":
            raise HTTPException(401, "No es un refresh token")
        user = get_user(payload["sub"])
        if not user:
            raise HTTPException(401, "Usuario no encontrado")
        tokens = _tokens(user["username"])
        _set_auth_cookies(response, tokens)
        return tokens
    except ValueError as e:
        raise HTTPException(401, str(e))

@router.get("/session", response_model=TokenResponse)
def session(request: Request, response: Response):
    token = request.cookies.get(REFRESH_COOKIE) or request.cookies.get(ACCESS_COOKIE, "")
    if not token:
        raise HTTPException(401, "Sesion no encontrada")
    try:
        payload = verify_jwt(token)
        user = get_user(payload["sub"])
        if not user:
            raise HTTPException(401, "Usuario no encontrado")
        tokens = _tokens(user["username"])
        _set_auth_cookies(response, tokens)
        return tokens
    except ValueError as e:
        raise HTTPException(401, str(e))

@router.post("/logout")
def logout(response: Response):
    _clear_auth_cookies(response)
    return {"ok": True}

@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return {"username": user["username"], "created_at": user["created_at"], "last_login": user["last_login"]}


def _google_config():
    client_id = getattr(settings, "GOOGLE_CLIENT_ID", "")
    client_secret = getattr(settings, "GOOGLE_CLIENT_SECRET", "")
    if not client_id or not client_secret:
        raise HTTPException(503, "Google login no esta configurado")
    return client_id, client_secret

def _google_redirect_uri() -> str:
    return f"{settings.BASE_URL.rstrip('/')}/auth/google/callback"

def _google_start_url() -> str:
    client_id, _ = _google_config()
    now = time.time()
    for state, expires_at in list(_google_states.items()):
        if expires_at < now:
            _google_states.pop(state, None)
    state = secrets.token_urlsafe(24)
    _google_states[state] = now + GOOGLE_STATE_TTL
    params = {
        "client_id": client_id,
        "redirect_uri": _google_redirect_uri(),
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "access_type": "online",
        "prompt": "select_account",
    }
    return f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}"

def _claim_google_state(state: str):
    expires_at = _google_states.pop(state, None)
    if not expires_at or expires_at < time.time():
        raise HTTPException(400, "Estado OAuth invalido o expirado")

@router.get("/google/start-url")
def google_start_url():
    return {"auth_url": _google_start_url()}

@router.get("/google/start")
def google_start():
    return RedirectResponse(_google_start_url())

@router.get("/google/callback")
def google_callback(code: str, state: str):
    try:
        _claim_google_state(state)
    except HTTPException:
        return RedirectResponse(f"{settings.BASE_URL.rstrip('/')}/?auth_error=session_expired")
    client_id, client_secret = _google_config()
    try:
        token_response = httpx.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": client_id,
                "client_secret": client_secret,
                "redirect_uri": _google_redirect_uri(),
                "grant_type": "authorization_code",
            },
            timeout=15,
        )
        token_response.raise_for_status()
        access_token = token_response.json().get("access_token")
        if not access_token:
            raise HTTPException(400, "Google no entrego access_token")

        userinfo_response = httpx.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=15,
        )
        userinfo_response.raise_for_status()
        profile = userinfo_response.json()
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(400, f"No se pudo completar login con Google: {exc}") from exc

    email = (profile.get("email") or "").strip().lower()
    if not email or profile.get("email_verified") is False:
        raise HTTPException(400, "Google no confirmo un correo valido")

    user = get_user(email)
    if not user:
        user = create_user(email, secrets.token_urlsafe(32))
    touch_login(email)

    response = RedirectResponse(settings.BASE_URL.rstrip("/") or "/")
    _set_auth_cookies(response, _tokens(user["username"]))
    return response


# ── Admin ─────────────────────────────────────────────────────────────────────

def _require_admin(user: dict = Depends(get_current_user)) -> dict:
    admin_username = os.getenv("FLOWCRAFT_ADMIN_USERNAME", "admin")
    extra = {e.strip() for e in os.getenv("FLOWCRAFT_ADMIN_EMAILS", "").split(",") if e.strip()}
    if user["username"] != admin_username and user["username"] not in extra:
        raise HTTPException(403, "Acceso restringido a administradores")
    return user

class CreateUserAdminBody(BaseModel):
    username: str
    password: Optional[str] = None

@router.get("/admin/users")
def admin_list_users(user: dict = Depends(_require_admin)):
    return list_users()

@router.post("/admin/users", status_code=201)
def admin_create_user(body: CreateUserAdminBody, _user: dict = Depends(_require_admin)):
    password = body.password or secrets.token_urlsafe(32)
    if len(password) < 8:
        raise HTTPException(422, "La contraseña debe tener al menos 8 caracteres")
    return create_user(body.username, password)

@router.delete("/admin/users/{user_id}")
def admin_delete_user(user_id: int, user: dict = Depends(_require_admin)):
    if user["id"] == user_id:
        raise HTTPException(400, "No puedes eliminar tu propia cuenta")
    delete_user_by_id(user_id)
    return {"deleted": True}


class ChangePasswordBody(BaseModel):
    current_password: str
    new_password:     str

@router.post("/password")
def change_password(body: ChangePasswordBody, user: dict = Depends(get_current_user)):
    if not verify_password(body.current_password, user["password"]):
        raise HTTPException(401, "Contraseña actual incorrecta")
    if len(body.new_password) < 8:
        raise HTTPException(422, "La nueva contraseña debe tener al menos 8 caracteres")
    update_password(user["id"], hash_password(body.new_password))
    return {"ok": True}
