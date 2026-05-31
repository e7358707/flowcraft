"""
connectors/oauth.py - OAuth 2.0 flow.

The start endpoint requires the authenticated user JWT. The callback consumes a
short-lived state token created server-side and saves provider tokens in vault.
"""

import json
import os
import secrets
import time
from datetime import timedelta
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse, RedirectResponse

from auth import create_jwt, get_current_user, verify_jwt
from connectors.vault import save_credential
from settings import settings

router = APIRouter(prefix="/oauth", tags=["oauth"])

# Kept only for backwards-compatible tests/imports; OAuth connector state is
# signed so callbacks work across multiple uvicorn workers.
_states: dict[str, dict] = {}
OAUTH_STATE_TTL_SECONDS = int(os.getenv("OAUTH_STATE_TTL_SECONDS", "600"))


def _connector(connector_id: str):
    from connectors.registry import connector_registry

    connector = connector_registry.get(connector_id)
    if not connector or not connector.oauth:
        raise HTTPException(400, f"El conector '{connector_id}' no soporta OAuth")
    return connector


def _cleanup_states(now: float | None = None):
    now = now or time.time()
    expired = [
        state
        for state, ctx in _states.items()
        if now - float(ctx.get("created_at", 0)) > OAUTH_STATE_TTL_SECONDS
    ]
    for state in expired:
        _states.pop(state, None)


def _pop_state(state: str, connector_id: str) -> dict:
    try:
        ctx = verify_jwt(state)
    except Exception as exc:
        _cleanup_states()
        raise HTTPException(400, "Estado OAuth invalido o expirado") from exc
    if ctx.get("type") != "oauth_state":
        raise HTTPException(400, "Estado OAuth invalido o expirado")
    if ctx.get("connector_id") != connector_id:
        raise HTTPException(400, "Estado OAuth invalido o expirado")
    return ctx


def _get_oauth_client(connector_id: str, connector, user_id: int) -> tuple[str, str]:
    """Lee client_id/secret del entorno; usa vault server_config como fallback."""
    client_id     = os.getenv(connector.oauth.client_id_env,     "")
    client_secret = os.getenv(connector.oauth.client_secret_env, "")

    if not client_id or not client_secret:
        from connectors.vault import get_credential
        try:
            cfg = get_credential(user_id, connector_id, "server_config")
            if not client_id:
                client_id     = cfg.get(connector.oauth.client_id_env,     "")
            if not client_secret:
                client_secret = cfg.get(connector.oauth.client_secret_env, "")
        except Exception:
            pass

    if not client_id:
        raise HTTPException(
            503,
            f"Falta configurar {connector.oauth.client_id_env} para conectar {connector.name}",
        )
    return client_id, client_secret


def _build_authorization_url(
    connector_id: str,
    credential_name: str,
    user: dict,
) -> tuple[str, str]:
    connector = _connector(connector_id)
    client_id, _ = _get_oauth_client(connector_id, connector, user["id"])

    state = create_jwt(
        {
            "type": "oauth_state",
            "nonce": secrets.token_urlsafe(16),
            "connector_id": connector_id,
            "user_id": user["id"],
            "credential_name": credential_name,
        },
        timedelta(seconds=OAUTH_STATE_TTL_SECONDS),
    )
    _cleanup_states()

    redirect_uri = f"{settings.BASE_URL}/oauth/callback/{connector_id}"
    params = {
        "client_id": client_id,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": connector.oauth.scope,
        "state": state,
    }
    params.update(connector.oauth.extra_auth_params)
    return f"{connector.oauth.auth_url}?{urlencode(params)}", state


@router.get("/start-url/{connector_id}")
def oauth_start_url(
    connector_id: str,
    credential_name: str = "default",
    user: dict = Depends(get_current_user),
):
    url, state = _build_authorization_url(connector_id, credential_name, user)
    return {
        "connector_id": connector_id,
        "auth_url": url,
        "state": state,
        "expires_in": OAUTH_STATE_TTL_SECONDS,
    }


@router.get("/start/{connector_id}")
def oauth_start(
    connector_id: str,
    credential_name: str = "default",
    user: dict = Depends(get_current_user),
):
    url, _ = _build_authorization_url(connector_id, credential_name, user)
    return RedirectResponse(url)


@router.get("/callback/{connector_id}")
async def oauth_callback(connector_id: str, code: str, state: str):
    ctx = _pop_state(state, connector_id)
    connector = _connector(connector_id)
    client_id, client_secret = _get_oauth_client(connector_id, connector, ctx["user_id"])
    redirect_uri = f"{settings.BASE_URL}/oauth/callback/{connector_id}"

    async with httpx.AsyncClient() as client:
        response = await client.post(
            connector.oauth.token_url,
            data={
                "code": code,
                "client_id": client_id,
                "client_secret": client_secret,
                "redirect_uri": redirect_uri,
                "grant_type": "authorization_code",
            },
            timeout=15,
        )

    if response.status_code != 200:
        raise HTTPException(400, f"Error al obtener token: {response.text}")

    tokens = response.json()
    expires_in = tokens.get("expires_in")
    save_credential(
        user_id=ctx["user_id"],
        connector_id=connector_id,
        name=ctx["credential_name"],
        data={
            "access_token":  tokens.get("access_token"),
            "refresh_token": tokens.get("refresh_token"),
            "token_type":    tokens.get("token_type", "Bearer"),
            "scope":         tokens.get("scope", ""),
            "expires_at":    time.time() + int(expires_in) if expires_in else None,
        },
    )

    connector_json = json.dumps(connector_id)
    return HTMLResponse(f"""
        <html><head><title>FlowCraft - Connected</title></head>
        <body style="font-family:monospace;background:#07071A;color:#FF5500;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
        <div style="text-align:center">
            <div style="font-size:32px;margin-bottom:12px">OK</div>
            <div style="font-size:14px">{connector_id} conectado correctamente</div>
            <div style="font-size:11px;color:#404068;margin-top:8px">Esta ventana se cerrara en 2 segundos</div>
        </div>
        <script>
            window.opener?.postMessage({{type:'oauth_success',connector:{connector_json}}}, '*');
            setTimeout(() => window.close(), 2000);
        </script>
        </body></html>
    """)


async def refresh_oauth_token(user_id: int, connector_id: str, credential_name: str) -> dict:
    """
    Renueva el access_token usando el refresh_token guardado en vault.
    Actualiza el vault con el nuevo token (y el nuevo refresh_token si el
    proveedor lo rota, como Google con access_type=offline).
    """
    from connectors.vault import get_credential

    connector = _connector(connector_id)
    try:
        client_id, client_secret = _get_oauth_client(connector_id, connector, user_id)
    except HTTPException as e:
        raise ValueError(str(e.detail)) from e
    creds = get_credential(user_id, connector_id, credential_name)
    refresh = creds.get("refresh_token")
    if not refresh:
        raise ValueError(
            f"Token de '{connector_id}' expirado y no hay refresh_token — "
            "el usuario debe reconectar la cuenta via OAuth"
        )

    async with httpx.AsyncClient() as client:
        response = await client.post(
            connector.oauth.token_url,
            data={
                "refresh_token": refresh,
                "client_id":     client_id,
                "client_secret": client_secret,
                "grant_type":    "refresh_token",
            },
            timeout=15,
        )

    if response.status_code != 200:
        raise ValueError(
            f"Refresh fallido para '{connector_id}' (HTTP {response.status_code}) — "
            "el usuario debe reconectar la cuenta via OAuth"
        )

    new_tokens = response.json()
    expires_in = new_tokens.get("expires_in")
    updated = {
        **creds,
        "access_token": new_tokens["access_token"],
        "expires_at":   time.time() + int(expires_in) if expires_in else None,
    }
    # Algunos proveedores (Google) rotan el refresh_token en cada renovación
    if new_tokens.get("refresh_token"):
        updated["refresh_token"] = new_tokens["refresh_token"]

    save_credential(user_id, connector_id, credential_name, updated)
    return updated


async def refresh_if_needed(
    user_id: int,
    connector_id: str,
    credential_name: str,
    credentials: dict,
) -> dict:
    """
    Refresca proactivamente si el token expira en menos de 5 minutos.
    Devuelve las credenciales actualizadas (o las mismas si no hay que refrescar).
    Solo actúa si hay refresh_token y expires_at en el vault.
    """
    if not credentials.get("refresh_token"):
        return credentials
    expires_at = credentials.get("expires_at")
    if not expires_at:
        return credentials
    if float(expires_at) - time.time() > 300:   # más de 5 min restantes → ok
        return credentials
    return await refresh_oauth_token(user_id, connector_id, credential_name)
