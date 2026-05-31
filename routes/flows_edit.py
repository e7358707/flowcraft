"""
routes/flows_edit.py — Edición granular de nodos y aristas.

Cada operación carga el flow completo, muta data en memoria y guarda de vuelta.
Reutiliza db.save_flow para mantener historial de versiones.

NOTA sobre formato de aristas: el executor lee {src, tgt, sh, th}
  src/tgt = node IDs
  sh = source handle (output name, e.g. "ok", "true", "false")
  th = target handle (input name, typically "in")
"""
import uuid
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

import db
from auth import get_current_user

router = APIRouter(tags=["flows-edit"])

# El executor (executor.py) usa `node.type` para elegir handler y `node.subtype`
# para comportamiento específico (e.g. método HTTP). Esta tabla mapea el tipo
# user-facing al formato interno que espera el executor.
_NODE_TYPES: dict[str, dict] = {
    "manual":            {"type": "trigger",   "subtype": "manual"},
    "schedule":          {"type": "trigger",   "subtype": "schedule"},
    "webhook":           {"type": "trigger",   "subtype": "webhook"},
    "http_get":          {"type": "http",      "subtype": "GET"},
    "http_post":         {"type": "http",      "subtype": "POST"},
    "http_put":          {"type": "http",      "subtype": "PUT"},
    "telegram_send":     {"type": "connector", "subtype": "telegram_send"},
    "telegram_photo":    {"type": "connector", "subtype": "telegram_photo"},
    "condition_if":      {"type": "condition", "subtype": "condition_if"},
    "condition_switch":  {"type": "condition", "subtype": "condition_switch"},
    "python_script":     {"type": "code",      "subtype": "python_script"},
    "python_transform":  {"type": "code",      "subtype": "python_transform"},
    "delay_wait":        {"type": "delay",     "subtype": "delay_wait"},
    "delay_throttle":    {"type": "delay",     "subtype": "delay_throttle"},
    "storage_read":      {"type": "storage",   "subtype": "storage_read"},
    "storage_write":     {"type": "storage",   "subtype": "storage_write"},
    "ai_generate_ideas": {"type": "ai",        "subtype": "ai_generate_ideas"},
    "ai_write_copy":     {"type": "ai",        "subtype": "ai_write_copy"},
}


class NodeCreate(BaseModel):
    type: str
    config: dict = {}
    position: dict = {"x": 400, "y": 200}


class NodeUpdate(BaseModel):
    config: dict


class EdgeCreate(BaseModel):
    from_node: str
    to_node: str
    from_output: str = "ok"


def _position(body_position: dict) -> tuple[float, float]:
    try:
        x = float(body_position.get("x", 400))
    except (AttributeError, TypeError, ValueError):
        x = 400.0
    try:
        y = float(body_position.get("y", 200))
    except (AttributeError, TypeError, ValueError):
        y = 200.0
    return x, y


def _load(flow_id: str, user_id: int) -> dict:
    flow = db.get_flow(flow_id, user_id)
    if not flow:
        raise HTTPException(404, "Flow no encontrado")
    return flow


def _save(flow: dict, user_id: int) -> None:
    db.save_flow(flow["id"], user_id, flow["name"], flow["data"])


# ── Nodes ─────────────────────────────────────────────────────────────────────

@router.post("/flows/{flow_id}/nodes", status_code=201)
def add_node(flow_id: str, body: NodeCreate, user: dict = Depends(get_current_user)):
    mapping = _NODE_TYPES.get(body.type)
    if not mapping:
        valid = sorted(_NODE_TYPES.keys())
        raise HTTPException(422, f"Tipo '{body.type}' inválido. Válidos: {valid}")
    flow = _load(flow_id, user["id"])
    node_id = uuid.uuid4().hex[:8]
    x, y = _position(body.position)
    node = {
        "id":       node_id,
        "type":     mapping["type"],
        "subtype":  mapping["subtype"],
        "config":   body.config,
        "x":        x,
        "y":        y,
        "position": {"x": x, "y": y},
    }
    flow["data"].setdefault("nodes", []).append(node)
    _save(flow, user["id"])
    return {"node_id": node_id, "node": node}


@router.patch("/flows/{flow_id}/nodes/{node_id}")
def update_node(
    flow_id: str,
    node_id: str,
    body: NodeUpdate,
    user: dict = Depends(get_current_user),
):
    flow = _load(flow_id, user["id"])
    for node in flow["data"].get("nodes", []):
        if node.get("id") == node_id:
            node.setdefault("config", {}).update(body.config)
            _save(flow, user["id"])
            return {"node_id": node_id, "config": node["config"]}
    raise HTTPException(404, "Nodo no encontrado")


@router.delete("/flows/{flow_id}/nodes/{node_id}")
def delete_node(flow_id: str, node_id: str, user: dict = Depends(get_current_user)):
    flow = _load(flow_id, user["id"])
    data = flow["data"]
    before = len(data.get("nodes", []))
    data["nodes"] = [n for n in data.get("nodes", []) if n.get("id") != node_id]
    if len(data["nodes"]) == before:
        raise HTTPException(404, "Nodo no encontrado")
    # Elimina aristas conectadas al nodo borrado
    data["edges"] = [
        e for e in data.get("edges", [])
        if e.get("src") != node_id and e.get("tgt") != node_id
    ]
    _save(flow, user["id"])
    return {"deleted": True, "node_id": node_id}


# ── Edges ─────────────────────────────────────────────────────────────────────

@router.post("/flows/{flow_id}/edges", status_code=201)
def add_edge(flow_id: str, body: EdgeCreate, user: dict = Depends(get_current_user)):
    flow = _load(flow_id, user["id"])
    node_ids = {n.get("id") for n in flow["data"].get("nodes", [])}
    if body.from_node not in node_ids:
        raise HTTPException(422, f"Nodo origen no existe: {body.from_node}")
    if body.to_node not in node_ids:
        raise HTTPException(422, f"Nodo destino no existe: {body.to_node}")
    edge_id = uuid.uuid4().hex[:8]
    edge = {
        "id":  edge_id,
        "src": body.from_node,
        "tgt": body.to_node,
        "sh":  body.from_output,
        "th":  "in",
    }
    flow["data"].setdefault("edges", []).append(edge)
    _save(flow, user["id"])
    return {"edge_id": edge_id, "edge": edge}


@router.delete("/flows/{flow_id}/edges/{edge_id}")
def delete_edge(flow_id: str, edge_id: str, user: dict = Depends(get_current_user)):
    flow = _load(flow_id, user["id"])
    before = len(flow["data"].get("edges", []))
    flow["data"]["edges"] = [
        e for e in flow["data"].get("edges", []) if e.get("id") != edge_id
    ]
    if len(flow["data"]["edges"]) == before:
        raise HTTPException(404, "Arista no encontrada")
    _save(flow, user["id"])
    return {"deleted": True, "edge_id": edge_id}
