"""
routes/connectors.py — CRUD de conectores y credenciales.
BUG CORREGIDO: importa db directamente, no config_routes.
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional

import db
from auth import get_current_user
from connectors.registry import connector_registry, get_all_metadata, get_by_category
from connectors.vault    import save_credential, resolve_credential, list_credentials, delete_credential, delete_connector_credentials
from ai_providers import (
    get_ai_provider_specs,
    is_ai_provider_id,
    normalize_ai_provider_id,
    validate_ai_credentials,
)

router = APIRouter(tags=["connectors"])


class CredentialBody(BaseModel):
    name:        str = "default"
    credentials: dict

class ExecuteBody(BaseModel):
    params:          dict = {}
    credential_name: str  = "default"

class ValidateBody(BaseModel):
    credentials: dict


def is_supported_credential_target(connector_id: str) -> bool:
    return connector_id in connector_registry or is_ai_provider_id(connector_id)


def _clean_credentials(credentials: dict) -> dict:
    cleaned = {}
    for key, value in dict(credentials or {}).items():
        if isinstance(value, str):
            value = value.strip()
            if not value:
                continue
        if value is None:
            continue
        cleaned[key] = value
    return cleaned


async def _validate_credentials_for_save(connector_id: str, credentials: dict):
    if is_ai_provider_id(connector_id):
        if not validate_ai_credentials(connector_id, credentials):
            raise HTTPException(422, "Credencial incompleta: falta API key o un campo requerido")
        return

    connector = connector_registry.get(connector_id)
    if not connector:
        raise HTTPException(404, f"Conector '{connector_id}' no encontrado")

    missing = [
        field.label
        for field in connector.credential_fields
        if field.required and not credentials.get(field.name)
    ]
    if missing:
        raise HTTPException(422, "Credencial incompleta: falta " + ", ".join(missing))

    try:
        valid = await connector.validate(credentials)
    except Exception as exc:
        raise HTTPException(422, f"Credencial invalida: {exc}") from exc
    if not valid:
        raise HTTPException(422, "Credencial invalida o incompleta")


# ── Connectors ────────────────────────────────────────────────────────────────

@router.get("/connectors")
def list_connectors():
    return {
        "connectors": get_all_metadata(),
        "by_category": get_by_category(),
        "ai_providers": get_ai_provider_specs(),
    }

@router.get("/connectors/{connector_id}")
def get_connector(connector_id: str):
    if is_ai_provider_id(connector_id):
        return get_ai_provider_specs()[normalize_ai_provider_id(connector_id)]
    c = connector_registry.get(connector_id)
    if not c: raise HTTPException(404, f"Conector '{connector_id}' no encontrado")
    return c.metadata()

@router.post("/connectors/{connector_id}/validate")
async def validate_connector(connector_id: str, body: ValidateBody, user: dict = Depends(get_current_user)):
    credentials = _clean_credentials(body.credentials)
    if is_ai_provider_id(connector_id):
        return {"valid": validate_ai_credentials(connector_id, credentials)}
    c = connector_registry.get(connector_id)
    if not c: raise HTTPException(404, f"Conector '{connector_id}' no encontrado")
    try:
        valid = await c.validate(credentials)
        return {"valid": valid}
    except Exception as e:
        return {"valid": False, "error": str(e)}

@router.post("/connectors/{connector_id}/execute/{action_id}")
async def execute_action(
    connector_id: str,
    action_id: str,
    body: ExecuteBody,
    user: dict = Depends(get_current_user),
):
    c = connector_registry.get(connector_id)
    if not c: raise HTTPException(404, f"Conector '{connector_id}' no encontrado")
    try:
        credentials = resolve_credential(user["id"], connector_id, body.credential_name)
    except ValueError as e:
        raise HTTPException(404, str(e))
    try:
        result = await c.execute(action_id, body.params, credentials)
        return {"success": True, "output": result}
    except Exception as e:
        raise HTTPException(500, str(e))


# ── Credentials ───────────────────────────────────────────────────────────────

@router.get("/credentials")
def list_creds(user: dict = Depends(get_current_user)):
    return list_credentials(user["id"])

@router.get("/credentials/{connector_id}")
def list_connector_creds(connector_id: str, user: dict = Depends(get_current_user)):
    return list_credentials(user["id"], connector_id)

@router.post("/credentials/{connector_id}")
async def save_creds(connector_id: str, body: CredentialBody, user: dict = Depends(get_current_user)):
    if not is_supported_credential_target(connector_id):
        raise HTTPException(404, f"Conector o proveedor '{connector_id}' no encontrado")
    name = str(body.name or "default").strip() or "default"
    credentials = _clean_credentials(body.credentials)
    if name != "server_config":
        await _validate_credentials_for_save(connector_id, credentials)
    meta = save_credential(user["id"], connector_id, name, credentials)
    return {"saved": True, "credential": meta}

@router.delete("/credentials/{connector_id}/{name}")
def delete_creds(connector_id: str, name: str, user: dict = Depends(get_current_user)):
    delete_credential(user["id"], connector_id, name)
    return {"deleted": True}

@router.delete("/credentials/{connector_id}")
def delete_connector_creds(connector_id: str, user: dict = Depends(get_current_user)):
    deleted = delete_connector_credentials(user["id"], connector_id)
    return {"deleted": True, "count": deleted}
