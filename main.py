"""
main.py — FlowCraft API. Punto de entrada único.

BUG CORREGIDO: @app.on_event deprecated → reemplazado con lifespan.
BUG CORREGIDO: CORS wildcard → limitado a orígenes configurados.
BUG CORREGIDO: get_flows/get_flow/delete_flow → filtran por user_id.
BUG CORREGIDO: save_run → incluye user_id.

Run: uvicorn main:app --reload --port 8000
"""

import asyncio, uuid, logging, time
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import db
import scheduler
from notifications    import notify_failure
from auth             import router as auth_router, init_auth_db, get_current_user, verify_jwt, get_user
from connectors.vault import init_vault_db
from connectors.oauth import router as oauth_router
from routes.connectors import router as connectors_router
from routes.webhooks   import router as webhooks_router
from routes.flows_edit import router as flows_edit_router
from routes.meta       import router as meta_router
from flow_runtime import run_semaphore as _run_semaphore
from logging_config import RequestLoggingMiddleware, configure_logging
from rate_limit import RateLimitMiddleware
from settings import settings


configure_logging()
logger = logging.getLogger(__name__)


def _now_utc() -> datetime:
    return datetime.now(timezone.utc)

# ── Lifespan ──────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Validate environment before accepting requests
    from startup_check import check
    check()
    db.init_db()
    init_auth_db()
    init_vault_db()
    scheduler_task = asyncio.create_task(_scheduler_loop())
    try:
        yield
    finally:
        scheduler_task.cancel()
        try:
            await scheduler_task
        except asyncio.CancelledError:
            pass


app = FastAPI(title="FlowCraft API", version="0.2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins     = settings.cors_origins,
    allow_credentials = True,
    allow_methods     = ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers     = ["Authorization", "Content-Type"],
)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(RequestLoggingMiddleware)

app.include_router(auth_router)
app.include_router(oauth_router)
app.include_router(connectors_router)
app.include_router(webhooks_router)
app.include_router(flows_edit_router)
app.include_router(meta_router)


# ── Health ────────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    checks = {}
    try:
        with db._conn() as c:
            c.execute("SELECT 1").fetchone()
        checks["database"] = "ok"
    except Exception as exc:
        checks["database"] = f"failed: {exc}"

    try:
        from connectors.registry import connector_registry
        checks["connectors"] = len(connector_registry)
    except Exception as exc:
        checks["connectors"] = f"failed: {exc}"

    memory = {"rss_kb": None}
    try:
        import resource
        memory["rss_kb"] = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    except Exception:
        pass

    failed = [name for name, value in checks.items() if isinstance(value, str) and value.startswith("failed:")]
    payload = {
        "status": "degraded" if failed else "ok",
        "version": "0.2.0",
        "time": datetime.now().isoformat(),
        "checks": checks,
        "memory": memory,
    }
    if failed:
        raise HTTPException(503, payload)
    return payload


# ── WebSocket ─────────────────────────────────────────────────────────────────

class _WSManager:
    def __init__(self):
        self._sockets: dict[str, WebSocket] = {}

    async def connect(self, ws: WebSocket, cid: str):
        await ws.accept()
        self._sockets[cid] = ws

    def disconnect(self, cid: str):
        self._sockets.pop(cid, None)

    async def broadcast(self, msg: dict):
        dead = []
        for cid, ws in self._sockets.items():
            try:   await ws.send_json(msg)
            except: dead.append(cid)
        for cid in dead: self.disconnect(cid)

    async def send(self, cid: str, msg: dict):
        ws = self._sockets.get(cid)
        if ws:
            try: await ws.send_json(msg)
            except: self.disconnect(cid)


_ws = _WSManager()


def _authenticate_ws_token(token: str) -> dict:
    if not token:
        raise ValueError("Token requerido")
    payload = verify_jwt(token)
    user = get_user(payload["sub"])
    if not user:
        raise ValueError("Usuario no encontrado")
    return user


@app.websocket("/ws/{client_id}")
async def ws_endpoint(websocket: WebSocket, client_id: str):
    await _ws.connect(websocket, client_id)
    authenticated_user_id: int | None = None
    try:
        while True:
            data = await websocket.receive_json()
            if data.get("type") == "auth":
                try:
                    user = _authenticate_ws_token(data.get("token", ""))
                    authenticated_user_id = user["id"]
                    await _ws.send(client_id, {"type": "auth_ok", "user_id": authenticated_user_id})
                except Exception as exc:
                    await _ws.send(client_id, {"type": "auth_error", "message": str(exc)})
                    await websocket.close(code=1008)
                    break
            elif data.get("type") == "run":
                if authenticated_user_id is None:
                    await _ws.send(client_id, {"type": "error", "message": "WebSocket auth required"})
                    continue
                run_id  = str(uuid.uuid4())
                _schedule_run(run_id, data["flow"], authenticated_user_id)
                await _ws.send(client_id, {"type": "run_started", "run_id": run_id})
            elif data.get("type") == "ping":
                await _ws.send(client_id, {"type": "pong"})
    except WebSocketDisconnect:
        _ws.disconnect(client_id)


# ── Flows ─────────────────────────────────────────────────────────────────────

class FlowPayload(BaseModel):
    id:    str = ""
    name:  str = "Untitled"
    nodes: list
    edges: list


class ActivationPayload(BaseModel):
    active: bool


@app.get("/flows")
def list_flows(user: dict = Depends(get_current_user)):
    return db.get_flows(user["id"])


@app.post("/flows/import")
def import_flow(payload: dict, user: dict = Depends(get_current_user)):
    flow_doc = payload.get("flow") if isinstance(payload.get("flow"), dict) else payload
    data = flow_doc.get("data") if isinstance(flow_doc.get("data"), dict) else flow_doc
    if not isinstance(data, dict) or not isinstance(data.get("nodes"), list) or not isinstance(data.get("edges"), list):
        raise HTTPException(422, "Archivo de flow invalido")

    source_id = str(flow_doc.get("id") or data.get("id") or uuid.uuid4())
    name = str(flow_doc.get("name") or data.get("name") or "Imported Flow")
    overwrite = bool(payload.get("overwrite"))
    target_id = source_id

    if overwrite:
        if db.flow_id_exists(target_id) and not db.get_flow(target_id, user["id"]):
            raise HTTPException(409, "El id del flow pertenece a otro usuario")
    else:
        while db.flow_id_exists(target_id):
            target_id = f"{source_id}-{uuid.uuid4().hex[:8]}"

    imported_data = dict(data)
    imported_data["id"] = target_id
    imported_data["name"] = name
    try:
        version = db.save_flow(target_id, user["id"], name, imported_data)
    except ValueError as exc:
        raise HTTPException(409, str(exc)) from exc

    return {
        "id": target_id,
        "imported": True,
        "version": version,
        "flow": db.get_flow(target_id, user["id"]),
    }


@app.get("/flows/{flow_id}")
def get_flow(flow_id: str, user: dict = Depends(get_current_user)):
    flow = db.get_flow(flow_id, user["id"])
    if not flow: raise HTTPException(404, "Flow no encontrado")
    return flow


@app.get("/flows/{flow_id}/versions")
def get_flow_versions(flow_id: str, user: dict = Depends(get_current_user)):
    if not db.get_flow(flow_id, user["id"]):
        raise HTTPException(404, "Flow no encontrado")
    return db.get_flow_versions(flow_id, user["id"])


@app.get("/flows/{flow_id}/export")
def export_flow(flow_id: str, user: dict = Depends(get_current_user)):
    flow = db.get_flow(flow_id, user["id"])
    if not flow:
        raise HTTPException(404, "Flow no encontrado")
    return {
        "format": "flowcraft.workflow.v1",
        "exported_at": _now_utc().isoformat(),
        "flow": {
            "id": flow["id"],
            "name": flow["name"],
            "active": flow["active"],
            "schedule": flow.get("schedule"),
            "next_run_at": flow.get("next_run_at"),
            "data": flow["data"],
        },
        "versions": db.get_flow_versions(flow_id, user["id"]),
    }


@app.post("/flows/{flow_id}/versions/{version}/restore")
def restore_flow_version(flow_id: str, version: int, user: dict = Depends(get_current_user)):
    if not db.get_flow(flow_id, user["id"]):
        raise HTTPException(404, "Flow no encontrado")
    new_version = db.restore_flow_version(flow_id, user["id"], version)
    if not new_version:
        raise HTTPException(404, "Version no encontrada")
    return {
        "id": flow_id,
        "restored_from": version,
        "version": new_version,
        "flow": db.get_flow(flow_id, user["id"]),
    }


@app.post("/flows/{flow_id}/activation")
def set_flow_activation(flow_id: str, body: ActivationPayload, user: dict = Depends(get_current_user)):
    flow = db.get_flow(flow_id, user["id"])
    if not flow:
        raise HTTPException(404, "Flow no encontrado")

    schedule = None
    next_run_at = None
    if body.active:
        schedule = scheduler.extract_flow_schedule(flow["data"])
        if not schedule:
            raise HTTPException(422, "El flow no tiene un trigger schedule activo")
        next_run_at = scheduler.compute_next_run(
            schedule["cron"],
            _now_utc(),
            schedule.get("tz", "UTC"),
        ).isoformat()

    db.set_flow_activation(flow_id, user["id"], body.active, schedule, next_run_at)
    return {"id": flow_id, "active": body.active, "schedule": schedule, "next_run_at": next_run_at}


@app.post("/flows")
def save_flow(payload: FlowPayload, user: dict = Depends(get_current_user)):
    flow_id = payload.id or str(uuid.uuid4())
    try:
        version = db.save_flow(flow_id, user["id"], payload.name, payload.model_dump())
    except ValueError as exc:
        raise HTTPException(409, str(exc)) from exc
    return {"id": flow_id, "saved": True, "version": version}


@app.delete("/flows/{flow_id}")
def delete_flow(flow_id: str, user: dict = Depends(get_current_user)):
    db.delete_flow(flow_id, user["id"])
    return {"deleted": True}


@app.post("/flows/{flow_id}/run")
async def run_flow(flow_id: str, user: dict = Depends(get_current_user)):
    flow = db.get_flow(flow_id, user["id"])
    if not flow: raise HTTPException(404, "Flow no encontrado")
    run_id = str(uuid.uuid4())
    _schedule_run(run_id, flow["data"], user["id"])
    return {"run_id": run_id, "status": "started"}


@app.post("/run")
async def run_direct(payload: FlowPayload, user: dict = Depends(get_current_user)):
    run_id = str(uuid.uuid4())
    _schedule_run(run_id, payload.model_dump(), user["id"])
    return {"run_id": run_id, "status": "started"}


@app.get("/runs")
def list_runs(
    flow_id: str | None = None,
    status: str | None = None,
    limit: int = 50,
    user: dict = Depends(get_current_user),
):
    allowed_statuses = {"running", "completed", "failed"}
    if status and status not in allowed_statuses:
        raise HTTPException(422, "Estado de run no permitido")
    return db.list_runs(user["id"], limit=limit, flow_id=flow_id, status=status)


@app.get("/runs/{run_id}")
def get_run(run_id: str, user: dict = Depends(get_current_user)):
    run = db.get_run(run_id, user["id"])
    if not run: raise HTTPException(404, "Run no encontrado")
    return run


@app.post("/runs/{run_id}/replay")
async def replay_run(run_id: str, user: dict = Depends(get_current_user)):
    source = db.get_run(run_id, user["id"])
    if not source:
        raise HTTPException(404, "Run no encontrado")
    if not source.get("flow_id"):
        raise HTTPException(422, "Este run no pertenece a un flow guardado")

    flow = db.get_flow(source["flow_id"], user["id"])
    if not flow:
        raise HTTPException(404, "Flow original no encontrado")

    new_run_id = str(uuid.uuid4())
    _schedule_run(new_run_id, flow["data"], user["id"])
    return {
        "run_id": new_run_id,
        "source_run_id": run_id,
        "flow_id": source["flow_id"],
        "status": "started",
    }


# ── Flow runner ───────────────────────────────────────────────────────────────

def _schedule_run(run_id: str, flow_data: dict, user_id: int, notify: bool = False) -> asyncio.Task:
    task = asyncio.create_task(_run_task(run_id, flow_data, user_id, notify=notify))
    task.add_done_callback(_log_background_task_result)
    return task


def _log_background_task_result(task: asyncio.Task):
    try:
        task.result()
    except asyncio.CancelledError:
        logger.warning("background_run_cancelled")
    except Exception:
        logger.exception("background_run_failed")


async def _scheduler_loop():
    while True:
        try:
            await scheduler.run_scheduler_tick(
                _now_utc(),
                lambda r, f, u: _schedule_run(r, f, u, notify=True),
            )
        except Exception:
            logger.exception("scheduler_tick_failed")
        await asyncio.sleep(30)


async def _run_task(run_id: str, flow_data: dict, user_id: int, notify: bool = False):
    from executor import FlowExecutor
    async with _run_semaphore:
        executor = FlowExecutor(user_id=user_id)
        flow_id = flow_data.get("id", "")
        node_index = {node.get("id"): node for node in flow_data.get("nodes", [])}
        node_started_at: dict[str, float] = {}

        async def on_event(event: dict):
            node_id = event.get("node_id")
            if node_id:
                if event.get("type") == "node_start":
                    node = node_index.get(node_id, {})
                    node_started_at[node_id] = time.perf_counter()
                    db.start_node_execution(
                        run_id,
                        user_id,
                        flow_id,
                        node_id,
                        node.get("type", ""),
                        event.get("label", node.get("subtype", node.get("type", ""))),
                        event.get("input", {}),
                    )
                elif event.get("type") == "node_retry":
                    db.mark_node_retry(
                        run_id,
                        node_id,
                        int(event.get("attempt", 1)) + 1,
                        event.get("error", ""),
                    )
                elif event.get("type") == "node_retry_success":
                    db.mark_node_retry(
                        run_id,
                        node_id,
                        int(event.get("attempt", 1)),
                        "",
                    )
                elif event.get("type") in {"node_done", "node_error"}:
                    started = node_started_at.get(node_id, time.perf_counter())
                    duration_ms = round((time.perf_counter() - started) * 1000, 2)
                    db.finish_node_execution(
                        run_id,
                        node_id,
                        "completed" if event.get("type") == "node_done" else "failed",
                        event.get("output"),
                        event.get("error"),
                        duration_ms,
                    )
            await _ws.broadcast({"run_id": run_id, **event})

        db.save_run(run_id, flow_id, user_id, "running")
        try:
            result = await executor.execute(flow_data, on_event)
            db.update_run(run_id, "completed", result)
            await _ws.broadcast({"run_id": run_id, "type": "completed", "result": result})
        except Exception as e:
            db.update_run(run_id, "failed", {"error": str(e)})
            await _ws.broadcast({"run_id": run_id, "type": "error", "message": str(e)})
            if notify:
                await notify_failure(
                    flow_name=flow_data.get("name", ""),
                    run_id=run_id,
                    error=str(e),
                    flow_id=flow_id,
                )
