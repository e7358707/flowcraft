"""
routes/webhooks.py — Receptor público de webhooks.
BUG CORREGIDO: usa FlowExecutor unificado (con soporte de conectores).
BUG CORREGIDO: importa db desde módulo correcto, no config_routes.
"""

import json, uuid, asyncio, hmac
from fastapi import APIRouter, Request, HTTPException, Header, Depends
from pydantic import BaseModel
from typing import Optional

import db
from auth import get_current_user
from flow_runtime import run_semaphore

router = APIRouter(tags=["webhooks"])


class WebhookBody(BaseModel):
    flow_id:      str
    node_id:      str
    connector_id: str = "http"


@router.get("/webhooks")
def list_webhooks(user: dict = Depends(get_current_user)):
    return db.list_webhooks(user["id"])


@router.post("/webhooks")
def create_webhook(body: WebhookBody, user: dict = Depends(get_current_user)):
    return db.create_webhook(user["id"], body.connector_id, body.flow_id, body.node_id)


@router.delete("/webhooks/{webhook_id}")
def delete_webhook(webhook_id: str, user: dict = Depends(get_current_user)):
    db.delete_webhook(webhook_id, user["id"])
    return {"deleted": True}


@router.post("/webhook/{webhook_id}")   # sin /s — endpoint público
async def receive_webhook(
    webhook_id: str,
    request: Request,
    x_flowcraft_secret: Optional[str] = Header(None),
):
    wh = db.get_webhook(webhook_id)
    if not wh:
        raise HTTPException(404, "Webhook no encontrado")

    if not hmac.compare_digest(x_flowcraft_secret or "", wh["secret"] or ""):
        raise HTTPException(403, "Secret inválido")

    try:    payload = await request.json()
    except: payload = {"raw": (await request.body()).decode()}

    flow = db.get_flow(wh["flow_id"], wh["user_id"])
    if not flow:
        raise HTTPException(404, "Flow asociado no encontrado")

    # Inyectar payload en el nodo trigger
    for node in flow["data"].get("nodes", []):
        if node["id"] == wh["node_id"]:
            node.setdefault("config", {})["_webhook_payload"] = payload
            break

    run_id = str(uuid.uuid4())
    asyncio.create_task(_run(run_id, flow["data"], wh["user_id"]))
    return {"received": True, "run_id": run_id}


async def _run(run_id: str, flow_data: dict, user_id: int):
    from executor import FlowExecutor   # CORREGIDO: FlowExecutor unificado
    async with run_semaphore:
        executor = FlowExecutor(user_id=user_id)
        db.save_run(run_id, flow_data.get("id", ""), user_id, "running")
        try:
            result = await executor.execute(flow_data, lambda e: asyncio.sleep(0))
            db.update_run(run_id, "completed", result)
        except Exception as e:
            db.update_run(run_id, "failed", {"error": str(e)})
