"""
executor.py — Motor de ejecución unificado.

BUG CORREGIDO: eliminado registry_compat que no existía como módulo.
BUG CORREGIDO: NodeRegistry ahora se importa directamente desde registry.py.
Unifica FlowExecutor (v1) y FlowExecutorV2 en una sola clase.
"""

import asyncio
import datetime
import importlib.util
import os
import posixpath
import re
from pathlib import Path
from typing import Callable
from connectors.registry import connector_registry
from connectors.vault    import resolve_credential
from security import evaluate_condition_expression, validate_public_http_url
from ai_providers import normalize_ai_provider_id, run_ai_node

# ── Variables globales {{var}} ────────────────────────────────────────────────

_BUILTIN_VARS: dict[str, callable] = {
    "fecha_actual":   lambda: datetime.date.today().isoformat(),
    "timestamp":      lambda: datetime.datetime.utcnow().isoformat() + "Z",
    "timestamp_unix": lambda: str(int(datetime.datetime.utcnow().timestamp())),
    "año":            lambda: str(datetime.date.today().year),
    "mes":            lambda: str(datetime.date.today().month),
    "dia":            lambda: str(datetime.date.today().day),
    "hora":           lambda: datetime.datetime.now().strftime("%H:%M"),
}

def _lookup_template_value(key: str, extra: dict | None = None):
    if not extra:
        return None
    parts = key.split(".")
    value = extra.get(parts[0])
    for part in parts[1:]:
        if isinstance(value, dict) and part in value:
            value = value[part]
        elif part == "out" and value is not None:
            value = value
        else:
            return None
    return value


def _resolve_variables(text: str, extra: dict | None = None) -> str:
    """Sustituye {{var}} y {{node_id.var}} con variables del contexto."""
    if not isinstance(text, str):
        return text
    def _replace(m: re.Match) -> str:
        key = m.group(1).strip()
        if key in _BUILTIN_VARS:
            return _BUILTIN_VARS[key]()
        value = _lookup_template_value(key, extra)
        if value is not None:
            return str(value)
        return m.group(0)          # deja sin cambio si no se conoce
    return re.sub(r"\{\{\s*([A-Za-z_][\w.-]*)\s*\}\}", _replace, text)


def _apply_variables_to_node(node: dict, extra: dict | None = None) -> dict:
    """Resuelve {{variables}} recursivamente en todos los strings del config."""
    def _resolve_val(v):
        if isinstance(v, str):
            return _resolve_variables(v, extra)
        if isinstance(v, dict):
            return {k: _resolve_val(vv) for k, vv in v.items()}
        if isinstance(v, list):
            return [_resolve_val(item) for item in v]
        return v
    cfg = {k: _resolve_val(v) for k, v in node.get("config", {}).items()}
    return {**node, "config": cfg}


def _edge_src(edge: dict) -> str | None:
    return edge.get("src") or edge.get("source") or edge.get("from_node") or edge.get("from")


def _edge_tgt(edge: dict) -> str | None:
    return edge.get("tgt") or edge.get("target") or edge.get("to_node") or edge.get("to")


def _edge_source_handle(edge: dict) -> str:
    return str(edge.get("sh") or edge.get("sourceHandle") or edge.get("from_output") or edge.get("output") or "out")


def _edge_target_handle(edge: dict) -> str:
    return str(edge.get("th") or edge.get("targetHandle") or edge.get("to_input") or edge.get("input") or "in")


def _result_value(result: dict, handle: str):
    if not isinstance(result, dict):
        return result
    if handle in result:
        return result.get(handle)
    if handle in {"ok", "success", "out", ""} and "out" in result:
        return result.get("out")
    if handle in {"ok", "out", ""} and len(result) == 1:
        return next(iter(result.values()))
    return None


def _put_input(inputs: dict, handle: str, value) -> None:
    if handle in inputs:
        if not isinstance(inputs[handle], list):
            inputs[handle] = [inputs[handle]]
        inputs[handle].append(value)
    else:
        inputs[handle] = value


def _template_context(inputs: dict, results: dict, nodes: dict, incoming_edges: list[dict]) -> dict:
    """Contexto oficial de templates: {{out}}, {{in}}, {{copy}}, {{ideas}} y {{node_id.out}}."""
    incoming = inputs.get("in")
    ctx = {
        "inputs": inputs,
        "input": incoming,
        "in": incoming,
    }
    if isinstance(incoming, dict):
        ctx.update(incoming)
    elif incoming is not None:
        ctx["out"] = incoming

    for node_id, result in results.items():
        ctx[node_id] = result

    for edge in incoming_edges:
        src = _edge_src(edge)
        if not src or src not in results:
            continue
        result = results[src]
        value = _result_value(result, _edge_source_handle(edge))
        ctx[src] = result
        if isinstance(result, dict):
            for key, item in result.items():
                ctx.setdefault(key, item)
        if value is not None:
            ctx["out"] = value
            src_node = nodes.get(src, {})
            marker = f"{src} {src_node.get('subtype', '')}".lower()
            if "copy" in marker:
                ctx["copy"] = value
            if "idea" in marker:
                ctx["ideas"] = value
    return ctx


def _is_auth_error(exc: Exception) -> bool:
    """Detecta errores 401/403 o mensajes de token expirado de httpx u otros."""
    try:
        import httpx
        if isinstance(exc, httpx.HTTPStatusError):
            return exc.response.status_code in (401, 403)
    except ImportError:
        pass
    msg = str(exc).lower()
    return any(kw in msg for kw in ("401", "403", "unauthorized", "token expired", "invalid token"))


ALLOWED_STORAGE_TABLES = {"content_queue", "ideas", "metrics"}
DEFAULT_ALLOWED_CODE_FUNCTIONS = {
    "modules/ideation.py": {"generate_ideas"},
    "modules/copywriter.py": {"generate_copy"},
    "modules/analytics.py": {"generate_weekly_report"},
}


def _normalize_script_path(script: str) -> str:
    raw = str(script or "").replace("\\", "/")
    if not raw or os.path.isabs(raw):
        raise ValueError("Script/function not allowed")
    normalized = posixpath.normpath(raw)
    if normalized in {"", "."} or normalized == ".." or normalized.startswith("../"):
        raise ValueError("Script/function not allowed")
    return normalized


def _allowed_code_functions() -> dict[str, set[str]]:
    allowed = {name: set(functions) for name, functions in DEFAULT_ALLOWED_CODE_FUNCTIONS.items()}
    extra = os.getenv("FLOWCRAFT_ALLOWED_CODE_FUNCTIONS", "")
    for item in [part.strip() for part in extra.split(",") if part.strip()]:
        if ":" not in item:
            continue
        script, fn = item.split(":", 1)
        if fn.strip():
            allowed.setdefault(_normalize_script_path(script), set()).add(fn.strip())
    return allowed


def _resolve_allowed_content_bot_script(script: str, fn: str) -> Path:
    normalized = _normalize_script_path(script)
    allowed = _allowed_code_functions()
    if normalized not in allowed or fn not in allowed[normalized]:
        raise ValueError("Script/function not allowed")

    bot_root = Path(os.getenv("CONTENT_BOT_PATH", "../content_bot")).resolve()
    script_path = (bot_root / Path(*normalized.split("/"))).resolve()
    try:
        script_path.relative_to(bot_root)
    except ValueError as exc:
        raise ValueError("Script/function not allowed") from exc
    if not script_path.is_file():
        raise FileNotFoundError(f"Script not found: {normalized}")
    return script_path


# ── Built-in node handlers ────────────────────────────────────────────────────

async def _handle_trigger(node: dict, inputs: dict) -> dict:
    await asyncio.sleep(0.05)
    payload = node.get("config", {}).get("_webhook_payload")
    out = payload if payload is not None else True
    return {
        "triggered":  True,
        "out":        out,
        "subtype":    node.get("subtype"),
        "payload":    payload,
    }


def _ai_credential_ref(node: dict) -> tuple[str, str]:
    cfg = node.get("config", {})
    provider_id = normalize_ai_provider_id(cfg.get("provider_id") or cfg.get("provider") or "ai_openai")
    cred_name = str(cfg.get("credential_name") or "default")
    return provider_id, cred_name


async def _handle_ai(node: dict, inputs: dict, user_id: int = None) -> dict:
    if not user_id:
        raise ValueError("user_id requerido para nodos IA con credenciales")
    provider_id, cred_name = _ai_credential_ref(node)
    credentials = resolve_credential(user_id, provider_id, cred_name)
    return await run_ai_node(node, inputs, credentials)


async def _handle_content_bot(node: dict, inputs: dict, user_id: int = None) -> dict:
    import sys, os
    cfg = node.get("config", {})
    subtype = node.get("subtype", "")
    if cfg.get("provider_id") or "Image" in subtype:
        if not user_id:
            raise ValueError("user_id requerido para Content Bot con IA")
        provider_id, cred_name = _ai_credential_ref(node)
        credentials = resolve_credential(user_id, provider_id, cred_name)
        return await run_ai_node(node, inputs, credentials)

    bot_path = os.getenv("CONTENT_BOT_PATH", "../content_bot")
    sys.path.insert(0, os.path.abspath(bot_path))
    try:
        if "Ideas" in subtype:
            from modules.ideation import generate_ideas
            ideas = generate_ideas()
            return {"out": ideas, "count": len(ideas)}
        if "Copy" in subtype or "Copywriter" in subtype:
            from modules.copywriter import generate_copy
            idea = inputs.get("in", {"title": "Test", "description": "Test"})
            if isinstance(idea, list) and idea: idea = idea[0]
            return {"out": generate_copy(idea)}
        if "Analytics" in subtype:
            from modules.analytics import generate_weekly_report
            return {"out": generate_weekly_report()}
    except Exception as e:
        return {"out": f"[{subtype}]", "note": str(e)}
    await asyncio.sleep(0.3)
    return {"out": f"[{subtype}] executed"}


async def _handle_condition(node: dict, inputs: dict) -> dict:
    expr   = node.get("config", {}).get("expr", "True")
    ctx    = {"input": inputs.get("in", {}), "inputs": inputs}
    error = None
    try:
        result = evaluate_condition_expression(expr, ctx)
    except Exception as exc:
        result = False
        error = str(exc)
    payload = {
        "true":  inputs.get("in") if result else None,
        "false": inputs.get("in") if not result else None,
    }
    if error:
        payload["error"] = error
    return payload


async def _handle_http(node: dict, inputs: dict) -> dict:
    import httpx
    cfg    = node.get("config", {})
    url    = cfg.get("url", "https://httpbin.org/get")
    method = node.get("subtype", "GET").upper()
    try:
        url = validate_public_http_url(url)
        async with httpx.AsyncClient() as c:
            r = await c.request(method, url, timeout=15)
            try:    body = r.json()
            except: body = r.text[:2000]
        return {"ok": {"status": r.status_code, "body": body}}
    except Exception as e:
        return {"err": str(e)}


async def _handle_code(node: dict, inputs: dict) -> dict:
    cfg    = node.get("config", {})

    # ── Inline Python editor ──────────────────────────────────────────
    inline_code = cfg.get("inline_code", "").strip()
    if inline_code:
        _SAFE_BUILTINS = {
            "__builtins__": {
                b.__name__: b for b in [
                    len, str, int, float, bool, list, dict, tuple, set,
                    range, enumerate, zip, map, filter, sorted, min, max,
                    sum, abs, round, isinstance, type, repr, print,
                ]
            }
        }
        _SAFE_BUILTINS["__builtins__"]["True"]  = True
        _SAFE_BUILTINS["__builtins__"]["False"] = False
        _SAFE_BUILTINS["__builtins__"]["None"]  = None
        local_ctx: dict = {"input": inputs.get("in"), "inputs": inputs, "result": None}
        try:
            exec(compile(inline_code, "<inline>", "exec"), _SAFE_BUILTINS, local_ctx)
            return {"out": local_ctx.get("result") if local_ctx.get("result") is not None else local_ctx.get("input")}
        except Exception as e:
            return {"out": None, "error": f"[inline] {type(e).__name__}: {e}"}

    # ── Script de módulo externo ──────────────────────────────────────
    script = cfg.get("script", "")
    fn     = cfg.get("fn", "")
    if script and fn:
        try:
            script_path = _resolve_allowed_content_bot_script(script, fn)
            spec     = importlib.util.spec_from_file_location("flowcraft_content_bot_module", script_path)
            if not spec or not spec.loader:
                raise ValueError("Script loader unavailable")
            module   = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)
            target = getattr(module, fn)
            if not callable(target):
                raise ValueError("Allowed function is not callable")
            return {"out": target()}
        except Exception as e:
            return {"out": None, "error": f"[script:{script}] {type(e).__name__}: {e}"}
    await asyncio.sleep(0.2)
    return {"out": None, "note": "Nodo Python sin código — escribe código inline o configura script:fn"}


async def _handle_debug(node: dict, inputs: dict) -> dict:
    """Imprime el valor en logs y lo pasa sin modificar al siguiente nodo."""
    import json
    cfg   = node.get("config", {})
    label = cfg.get("label") or node.get("subtype", "debug")
    data  = inputs.get("in")
    out = {
        "label":     label,
        "value":     data,
        "type":      type(data).__name__,
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
    }
    print(f"[DEBUG:{label}] {json.dumps(out, default=str)}", flush=True)
    return {"out": data, "debug": out}


async def _handle_publish(node: dict, inputs: dict) -> dict:
    platform = node.get("subtype", "").lower().replace(" (twitter)", "").replace(" ", "")
    content  = inputs.get("in") or {}
    try:
        import sys, os
        sys.path.insert(0, os.path.abspath(os.getenv("CONTENT_BOT_PATH", "../content_bot")))
        from modules.publisher import publish
        post_id = publish({**content, "platform": platform})
        return {"ok": {"platform": platform, "post_id": post_id}}
    except Exception as e:
        return {"ok": {"platform": platform, "simulated": True, "note": str(e)}}


async def _handle_delay(node: dict, inputs: dict) -> dict:
    ms = int(node.get("config", {}).get("ms", 1000))
    await asyncio.sleep(min(ms / 1000, 30))   # cap at 30s
    return {"out": inputs.get("in")}


async def _handle_storage(node: dict, inputs: dict) -> dict:
    import sqlite3, os
    table = node.get("config", {}).get("table", "")
    if not table:
        return {"out": [], "error": "No table specified"}
    if table not in ALLOWED_STORAGE_TABLES:
        return {"out": [], "error": f"Table not allowed: {table}"}
    try:
        db_path = os.path.join(os.getenv("CONTENT_BOT_PATH", "../content_bot"), "data", "content_bot.db")
        with sqlite3.connect(db_path) as c:
            c.row_factory = sqlite3.Row
            rows = c.execute(f'SELECT * FROM "{table}" LIMIT 10').fetchall()
        return {"out": [dict(r) for r in rows]}
    except Exception as e:
        return {"out": [], "error": str(e)}


_BUILTIN_HANDLERS = {
    "trigger":     _handle_trigger,
    "ai":          _handle_ai,
    "content_bot": _handle_content_bot,
    "condition":   _handle_condition,
    "http":        _handle_http,
    "code":        _handle_code,
    "debug":       _handle_debug,
    "publish":     _handle_publish,
    "delay":       _handle_delay,
    "storage":     _handle_storage,
}


# ── Executor ──────────────────────────────────────────────────────────────────

class FlowExecutor:
    """
    Ejecuta flujos en orden topológico.
    Soporta nodos built-in y nodos de tipo 'connector' que usan el vault.
    """

    def __init__(self, user_id: int = None):
        self.user_id = user_id

    async def execute(self, flow: dict, on_event: Callable) -> dict:
        nodes   = {n["id"]: n for n in flow.get("nodes", [])}
        edges   = flow.get("edges", [])
        results: dict = {}

        order = self._topological_sort(nodes, edges)

        for nid in order:
            # Recoger inputs de los nodos previos segun los edges del grafo.
            inputs: dict = {}
            incoming_edges: list[dict] = []
            for e in edges:
                src = _edge_src(e)
                if _edge_tgt(e) == nid and src in results:
                    incoming_edges.append(e)
                    _put_input(
                        inputs,
                        _edge_target_handle(e),
                        _result_value(results[src], _edge_source_handle(e)),
                    )

            context = _template_context(inputs, results, nodes, incoming_edges)
            node      = _apply_variables_to_node(nodes[nid], context)
            node_type = node.get("type", "")

            await on_event({
                "type":    "node_start",
                "node_id": nid,
                "label":   node.get("subtype", node_type),
                "input":   inputs,
            })

            try:
                if node_type == "connector":
                    fn = self._run_connector
                elif node_type in _BUILTIN_HANDLERS:
                    async def fn(n, i, _fn=_BUILTIN_HANDLERS[node_type]):
                        if node_type in {"ai", "content_bot"}:
                            return await _fn(n, i, self.user_id)
                        return await _fn(n, i)
                else:
                    async def fn(n, i):
                        return {"out": None, "note": f"Unknown node type: {node_type}"}

                result = await _with_retry(fn, node, inputs, on_event, nid)
                results[nid] = result or {}
                await on_event({"type": "node_done", "node_id": nid, "output": results[nid]})

            except Exception as e:
                # Construir mensaje de error con contexto del nodo
                err_type = type(e).__name__
                raw_msg  = str(e)
                cfg      = node.get("config", {})
                if node_type == "connector":
                    ctx = f"[{cfg.get('connector_id','')} / {cfg.get('action_id','')}]"
                elif node_type == "http":
                    ctx = f"[{node.get('subtype','GET')} {cfg.get('url','')[:55]}]"
                elif node_type in ("code", "debug"):
                    ctx = f"[{node.get('subtype', node_type)}]"
                else:
                    ctx = f"[{node_type}/{node.get('subtype', '')}]"
                full_error = f"{err_type} {ctx}: {raw_msg}"
                results[nid] = {"error": full_error}
                await on_event({"type": "node_error", "node_id": nid, "error": full_error})

        return results

    def _topological_sort(self, nodes: dict, edges: list) -> list[str]:
        in_degree = {nid: 0 for nid in nodes}
        adjacency = {nid: [] for nid in nodes}
        for e in edges:
            src = _edge_src(e)
            tgt = _edge_tgt(e)
            if src in adjacency and tgt in in_degree:
                adjacency[src].append(tgt)
                in_degree[tgt] += 1

        queue = [nid for nid, deg in in_degree.items() if deg == 0]
        order = []
        while queue:
            nid = queue.pop(0)
            order.append(nid)
            for nxt in adjacency[nid]:
                in_degree[nxt] -= 1
                if in_degree[nxt] == 0:
                    queue.append(nxt)

        if len(order) != len(nodes):
            raise ValueError("Ciclo detectado en el grafo del flujo")
        return order

    async def _run_connector(self, node: dict, inputs: dict) -> dict:
        cfg          = node.get("config", {})
        connector_id = cfg.get("connector_id", "")
        # Normaliza "Send Message" → "send_message" (el frontend guarda labels, el conector espera snake_case)
        raw_action   = cfg.get("action_id", "")
        action_id    = raw_action.lower().replace(" ", "_")
        cred_name    = cfg.get("credential_name", "") or "default"
        # Construye params: primero los del config (ya con {{vars}} resueltos), luego inyecta "in"
        cfg_params   = cfg.get("params", {})
        params       = {**cfg_params, "in": inputs.get("in")}
        # Si un campo de texto tiene el valor literal "{{in}}", lo resuelve aquí como fallback
        if isinstance(params.get("text"), str) and params["text"].strip() in ("{{in}}", "{{ in }}"):
            params["text"] = str(inputs.get("in") or "")
        if isinstance(params.get("message"), str) and params["message"].strip() in ("{{in}}", "{{ in }}"):
            params["message"] = str(inputs.get("in") or "")

        connector = connector_registry.get(connector_id)
        if not connector:
            raise ValueError(f"Conector '{connector_id}' no registrado")

        if not self.user_id:
            raise ValueError("user_id requerido para ejecutar conectores con credenciales")

        credentials = resolve_credential(self.user_id, connector_id, cred_name)

        # ── Refresh proactivo: si el token expira en < 5 min, renovar antes ──
        if credentials.get("refresh_token"):
            from connectors.oauth import refresh_if_needed
            credentials = await refresh_if_needed(
                self.user_id, connector_id, cred_name, credentials
            )

        try:
            return await connector.execute(action_id, params, credentials)
        except Exception as exc:
            # ── Refresh reactivo: 401/403 inesperado → intentar renovar una vez ──
            if _is_auth_error(exc) and credentials.get("refresh_token"):
                from connectors.oauth import refresh_oauth_token
                credentials = await refresh_oauth_token(
                    self.user_id, connector_id, cred_name
                )
                return await connector.execute(action_id, params, credentials)
            raise


# ── Retry wrapper ─────────────────────────────────────────────────────────────

async def _with_retry(fn, node: dict, inputs: dict, on_event, node_id: str) -> dict:
    """
    Ejecuta fn(node, inputs) con reintentos exponenciales.
    Configuración por nodo: node.config.retry = {attempts: N, delay: ms}
    """
    retry = node.get("config", {}).get("retry", {})
    max_attempts = min(int(retry.get("attempts", 1)), 10)  # cap at 10
    base_delay   = max(int(retry.get("delay",  1000)), 100) / 1000  # ms → s

    last_error = None
    for attempt in range(1, max_attempts + 1):
        try:
            result = await fn(node, inputs)
            if attempt > 1:
                await on_event({
                    "type":    "node_retry_success",
                    "node_id": node_id,
                    "attempt": attempt,
                })
            return result
        except Exception as e:
            last_error = e
            if attempt < max_attempts:
                wait = base_delay * (2 ** (attempt - 1))  # exponential backoff
                await on_event({
                    "type":    "node_retry",
                    "node_id": node_id,
                    "attempt": attempt,
                    "max":     max_attempts,
                    "wait_s":  round(wait, 1),
                    "error":   str(e),
                })
                await asyncio.sleep(wait)
            else:
                raise RuntimeError(
                    f"Failed after {max_attempts} attempt(s). Last error ({type(e).__name__}): {e}"
                ) from e

    raise RuntimeError(f"Unreachable: {last_error}")
