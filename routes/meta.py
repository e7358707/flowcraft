"""
routes/meta.py — Rutas requeridas por Meta (Facebook / Instagram).

Incluye:
  - Verificación de webhooks (GET) para Facebook e Instagram
  - Recepción de eventos (POST)
  - Páginas legales: /privacy, /terms
  - Callback de eliminación de datos (GDPR)
  - Página de estado de eliminación
"""

import os, hmac, hashlib, base64, json, secrets
from fastapi import APIRouter, Request, HTTPException, Query
from fastapi.responses import HTMLResponse, JSONResponse, PlainTextResponse

router = APIRouter(tags=["meta"])

INSTAGRAM_VERIFY_TOKEN = os.getenv("INSTAGRAM_VERIFY_TOKEN", "")
FACEBOOK_VERIFY_TOKEN  = os.getenv("FACEBOOK_VERIFY_TOKEN",  "")
FACEBOOK_APP_SECRET    = os.getenv("FACEBOOK_APP_SECRET",    "")


# ── Helpers ───────────────────────────────────────────────────────────────────

def _challenge_response(mode: str, token: str, challenge: str, expected: str) -> PlainTextResponse:
    if mode == "subscribe" and token == expected:
        return PlainTextResponse(challenge)
    raise HTTPException(403, "hub.verify_token inválido")


# ── Instagram Webhooks ────────────────────────────────────────────────────────

@router.get("/webhooks/instagram")
def instagram_verify(
    hub_mode:         str = Query(default="", alias="hub.mode"),
    hub_verify_token: str = Query(default="", alias="hub.verify_token"),
    hub_challenge:    str = Query(default="", alias="hub.challenge"),
):
    return _challenge_response(hub_mode, hub_verify_token, hub_challenge, INSTAGRAM_VERIFY_TOKEN)


@router.post("/webhooks/instagram")
async def instagram_events(request: Request):
    try:    payload = await request.json()
    except: payload = {}
    # Eventos: new_comment, new_message — futura integración con triggers de flows
    return JSONResponse({"received": True})


# ── Facebook Webhooks ─────────────────────────────────────────────────────────

@router.get("/webhooks/facebook")
def facebook_verify(
    hub_mode:         str = Query(default="", alias="hub.mode"),
    hub_verify_token: str = Query(default="", alias="hub.verify_token"),
    hub_challenge:    str = Query(default="", alias="hub.challenge"),
):
    return _challenge_response(hub_mode, hub_verify_token, hub_challenge, FACEBOOK_VERIFY_TOKEN)


@router.post("/webhooks/facebook")
async def facebook_events(request: Request):
    try:    payload = await request.json()
    except: payload = {}
    return JSONResponse({"received": True})


# ── Páginas legales ───────────────────────────────────────────────────────────

_CSS = "<style>body{font-family:sans-serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.7}h1{color:#6366f1}a{color:#6366f1}</style>"

_PRIVACY_HTML = f"""<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8">
<title>Política de Privacidad — FlowCraft</title>{_CSS}</head><body>
<h1>Política de Privacidad</h1>
<p><strong>Última actualización:</strong> Mayo 2026</p>
<p>FlowCraft (<a href="https://flowcraftspace.com">flowcraftspace.com</a>) es una plataforma de automatización de workflows.
Esta política describe cómo tratamos la información de los usuarios.</p>

<h2>Datos que recopilamos</h2>
<ul>
  <li>Correo electrónico y nombre de usuario para crear tu cuenta.</li>
  <li>Tokens de acceso OAuth para conectar servicios de terceros (Facebook, Instagram, Google, etc.).
      Se almacenan cifrados con AES-256-GCM.</li>
  <li>Logs de ejecución de tus flujos, usados únicamente para mostrarte el historial.</li>
</ul>

<h2>Cómo usamos los datos</h2>
<p>Usamos tus datos exclusivamente para ejecutar los flujos que tú configuras.
No vendemos ni compartimos datos personales con terceros salvo cuando el flujo lo requiere
(por ejemplo, publicar en tu página de Facebook).</p>

<h2>Datos de Facebook e Instagram</h2>
<p>Cuando conectas tu cuenta de Facebook o Instagram, FlowCraft obtiene acceso solo a los
permisos que autorizas. Puedes revocar el acceso desde la configuración de tu cuenta de Meta
en cualquier momento.</p>

<h2>Retención y eliminación</h2>
<p>Puedes solicitar la eliminación de tus datos enviando un correo a
<a href="mailto:privacy@flowcraftspace.com">privacy@flowcraftspace.com</a>
o desde la configuración de tu cuenta.</p>

<h2>Contacto</h2>
<p><a href="mailto:privacy@flowcraftspace.com">privacy@flowcraftspace.com</a></p>
</body></html>"""

_TERMS_HTML = f"""<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8">
<title>Términos de Servicio — FlowCraft</title>{_CSS}</head><body>
<h1>Términos de Servicio</h1>
<p><strong>Última actualización:</strong> Mayo 2026</p>
<p>Al usar FlowCraft aceptas estos términos. Nos reservamos el derecho de modificarlos con previo aviso.</p>

<h2>Uso aceptable</h2>
<ul>
  <li>No usar FlowCraft para spam, phishing ni actividades ilegales.</li>
  <li>Respetar los Términos de Servicio de los servicios que conectes (Facebook, Instagram, etc.).</li>
  <li>No automatizar acciones que violen las políticas de las plataformas externas.</li>
</ul>

<h2>Limitación de responsabilidad</h2>
<p>FlowCraft no se hace responsable de interrupciones de servicio ni de acciones realizadas
por tus flujos automatizados.</p>

<h2>Contacto</h2>
<p><a href="mailto:hello@flowcraftspace.com">hello@flowcraftspace.com</a></p>
</body></html>"""


@router.get("/privacy", response_class=HTMLResponse)
def privacy(): return HTMLResponse(_PRIVACY_HTML)

@router.get("/terms", response_class=HTMLResponse)
def terms():   return HTMLResponse(_TERMS_HTML)


# ── Data Deletion (Meta GDPR requirement) ────────────────────────────────────

def _decode_signed_request(signed_request: str, app_secret: str) -> dict:
    """Verifica y decodifica el signed_request de Meta (HMAC-SHA256)."""
    try:
        encoded_sig, payload = signed_request.split(".", 1)
    except ValueError:
        raise HTTPException(400, "signed_request malformado")

    def _b64d(s: str) -> bytes:
        s += "=" * (-len(s) % 4)
        return base64.urlsafe_b64decode(s)

    expected = hmac.new(app_secret.encode(), payload.encode(), hashlib.sha256).digest()
    if not hmac.compare_digest(expected, _b64d(encoded_sig)):
        raise HTTPException(400, "Firma inválida en signed_request")

    try:
        return json.loads(_b64d(payload))
    except Exception:
        raise HTTPException(400, "Payload inválido en signed_request")


@router.post("/api/auth/data-deletion")
async def data_deletion(request: Request):
    """
    Meta llama a este endpoint cuando un usuario solicita borrar sus datos.
    Responde con {url, confirmation_code} según la spec de Meta.
    """
    form = await request.form()
    signed_request = form.get("signed_request", "")
    if not signed_request:
        raise HTTPException(400, "signed_request requerido")
    if not FACEBOOK_APP_SECRET:
        raise HTTPException(503, "FACEBOOK_APP_SECRET no configurado")

    data = _decode_signed_request(signed_request, FACEBOOK_APP_SECRET)
    user_id = data.get("user_id", "unknown")

    code = secrets.token_hex(10)
    status_url = f"https://flowcraftspace.com/deletion-status?id={code}&user={user_id}"

    # TODO: encolar borrado real de datos del usuario de Meta
    return JSONResponse({"url": status_url, "confirmation_code": code})


@router.get("/deletion-status", response_class=HTMLResponse)
def deletion_status(id: str = "", user: str = ""):
    return HTMLResponse(f"""<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8">
<title>Eliminación de datos — FlowCraft</title>{_CSS}</head><body>
<h1>Solicitud de eliminación de datos recibida</h1>
<p>Código de confirmación: <strong>{id}</strong></p>
<p>Los datos vinculados a tu cuenta de Meta serán eliminados en un plazo de 30 días.</p>
<p>Consultas: <a href="mailto:privacy@flowcraftspace.com">privacy@flowcraftspace.com</a></p>
</body></html>""")
