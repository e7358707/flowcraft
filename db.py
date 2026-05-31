"""
db.py — SQLite: flows, runs, webhooks.
Un solo archivo, una sola fuente de verdad para el esquema.
"""

import sqlite3, json, uuid
from settings import settings


def _conn():
    c = sqlite3.connect(settings.DB_PATH, timeout=10, check_same_thread=False)
    c.execute("PRAGMA journal_mode=WAL")
    c.execute("PRAGMA synchronous=NORMAL")
    c.execute("PRAGMA busy_timeout=10000")
    c.row_factory = sqlite3.Row
    return c


def init_db():
    with _conn() as c:
        c.executescript("""
            CREATE TABLE IF NOT EXISTS flows (
                id         TEXT PRIMARY KEY,
                user_id    INTEGER NOT NULL,
                name       TEXT,
                data       TEXT,
                active     INTEGER DEFAULT 0,
                schedule   TEXT,
                next_run_at TEXT,
                last_scheduled_run_at TEXT,
                created_at TEXT DEFAULT (datetime('now')),
                updated_at TEXT DEFAULT (datetime('now'))
            );
            CREATE TABLE IF NOT EXISTS flow_versions (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                flow_id    TEXT NOT NULL,
                user_id    INTEGER NOT NULL,
                version    INTEGER NOT NULL,
                name       TEXT,
                data       TEXT NOT NULL,
                created_at TEXT DEFAULT (datetime('now')),
                UNIQUE(flow_id, user_id, version)
            );
            CREATE INDEX IF NOT EXISTS idx_flow_versions_flow
                ON flow_versions(flow_id, user_id, version);
            CREATE TABLE IF NOT EXISTS runs (
                id         TEXT PRIMARY KEY,
                flow_id    TEXT,
                user_id    INTEGER,
                status     TEXT,
                result     TEXT,
                created_at TEXT DEFAULT (datetime('now')),
                updated_at TEXT DEFAULT (datetime('now'))
            );
            CREATE TABLE IF NOT EXISTS node_executions (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                run_id      TEXT NOT NULL,
                user_id     INTEGER NOT NULL,
                flow_id     TEXT,
                node_id     TEXT NOT NULL,
                node_type   TEXT,
                label       TEXT,
                status      TEXT NOT NULL,
                input       TEXT,
                output      TEXT,
                error       TEXT,
                attempts    INTEGER DEFAULT 1,
                duration_ms REAL,
                started_at  TEXT DEFAULT (datetime('now')),
                finished_at TEXT,
                updated_at  TEXT DEFAULT (datetime('now')),
                UNIQUE(run_id, node_id)
            );
            CREATE INDEX IF NOT EXISTS idx_node_executions_run
                ON node_executions(run_id, user_id);
            CREATE TABLE IF NOT EXISTS webhooks (
                id           TEXT PRIMARY KEY,
                user_id      INTEGER,
                connector_id TEXT,
                flow_id      TEXT,
                node_id      TEXT,
                secret       TEXT,
                created_at   TEXT DEFAULT (datetime('now'))
            );
        """)
        for column, definition in {
            "active": "INTEGER DEFAULT 0",
            "schedule": "TEXT",
            "next_run_at": "TEXT",
            "last_scheduled_run_at": "TEXT",
        }.items():
            try:
                c.execute(f"ALTER TABLE flows ADD COLUMN {column} {definition}")
            except sqlite3.OperationalError as exc:
                if "duplicate column name" not in str(exc).lower():
                    raise


def _json_or_none(value):
    if value is None:
        return None
    return json.loads(value)


def _to_json(value) -> str:
    return json.dumps(value, ensure_ascii=False)


# ── Flows ─────────────────────────────────────────────────────────────────────

def save_flow(flow_id: str, user_id: int, name: str, data: dict):
    data = dict(data or {})
    data["id"] = flow_id
    data["name"] = name
    with _conn() as c:
        owner = c.execute("SELECT user_id FROM flows WHERE id=?", (flow_id,)).fetchone()
        if owner and int(owner["user_id"]) != int(user_id):
            raise ValueError("Flow id already belongs to another user")
        c.execute("""
            INSERT INTO flows (id, user_id, name, data, updated_at)
            VALUES (?,?,?,?,datetime('now'))
            ON CONFLICT(id) DO UPDATE SET
                name=excluded.name, data=excluded.data, updated_at=excluded.updated_at
        """, (flow_id, user_id, name, _to_json(data)))
        version = int(c.execute("""
            SELECT COALESCE(MAX(version), 0) + 1
            FROM flow_versions
            WHERE flow_id=? AND user_id=?
        """, (flow_id, user_id)).fetchone()[0])
        c.execute("""
            INSERT INTO flow_versions (flow_id, user_id, version, name, data)
            VALUES (?, ?, ?, ?, ?)
        """, (flow_id, user_id, version, name, _to_json(data)))
        return version


def flow_id_exists(flow_id: str) -> bool:
    with _conn() as c:
        row = c.execute("SELECT 1 FROM flows WHERE id=?", (flow_id,)).fetchone()
    return row is not None


def get_flow(flow_id: str, user_id: int) -> dict | None:
    with _conn() as c:
        row = c.execute(
            "SELECT * FROM flows WHERE id=? AND user_id=?", (flow_id, user_id)
        ).fetchone()
    if not row: return None
    d = dict(row)
    d["data"] = json.loads(d["data"])
    d["active"] = bool(d.get("active"))
    d["schedule"] = _json_or_none(d.get("schedule"))
    return d


def get_flows(user_id: int) -> list[dict]:
    """BUG CORREGIDO: filtra por user_id — antes devolvía todos los flujos de todos los usuarios."""
    with _conn() as c:
        rows = c.execute(
            "SELECT id, name, active, schedule, next_run_at, created_at, updated_at FROM flows WHERE user_id=? ORDER BY updated_at DESC",
            (user_id,)
        ).fetchall()
    result = []
    for row in rows:
        item = dict(row)
        item["active"] = bool(item.get("active"))
        item["schedule"] = _json_or_none(item.get("schedule"))
        result.append(item)
    return result


def get_flow_versions(flow_id: str, user_id: int) -> list[dict]:
    with _conn() as c:
        rows = c.execute("""
            SELECT version, name, data, created_at
            FROM flow_versions
            WHERE flow_id=? AND user_id=?
            ORDER BY version DESC
        """, (flow_id, user_id)).fetchall()
    result = []
    for row in rows:
        item = dict(row)
        data = json.loads(item.pop("data"))
        item["node_count"] = len(data.get("nodes", []))
        item["edge_count"] = len(data.get("edges", []))
        result.append(item)
    return result


def get_flow_version(flow_id: str, user_id: int, version: int) -> dict | None:
    with _conn() as c:
        row = c.execute("""
            SELECT version, name, data, created_at
            FROM flow_versions
            WHERE flow_id=? AND user_id=? AND version=?
        """, (flow_id, user_id, version)).fetchone()
    if not row:
        return None
    item = dict(row)
    item["data"] = json.loads(item["data"])
    return item


def restore_flow_version(flow_id: str, user_id: int, version: int) -> int | None:
    item = get_flow_version(flow_id, user_id, version)
    if not item:
        return None
    data = dict(item["data"])
    data["id"] = flow_id
    return save_flow(flow_id, user_id, item["name"] or data.get("name") or "Untitled", data)


def delete_flow(flow_id: str, user_id: int):
    with _conn() as c:
        c.execute("DELETE FROM flows WHERE id=? AND user_id=?", (flow_id, user_id))


def set_flow_activation(
    flow_id: str,
    user_id: int,
    active: bool,
    schedule: dict | None,
    next_run_at: str | None,
):
    with _conn() as c:
        c.execute("""
            UPDATE flows
            SET active=?,
                schedule=?,
                next_run_at=?,
                updated_at=datetime('now')
            WHERE id=? AND user_id=?
        """, (1 if active else 0, _to_json(schedule) if schedule else None,
              next_run_at, flow_id, user_id))


def list_due_flows(now_iso: str) -> list[dict]:
    with _conn() as c:
        rows = c.execute("""
            SELECT id, user_id, name, data, active, schedule, next_run_at, last_scheduled_run_at
            FROM flows
            WHERE active=1 AND next_run_at IS NOT NULL AND next_run_at <= ?
            ORDER BY next_run_at ASC
        """, (now_iso,)).fetchall()
    result = []
    for row in rows:
        item = dict(row)
        item["data"] = json.loads(item["data"])
        item["active"] = bool(item.get("active"))
        item["schedule"] = _json_or_none(item.get("schedule"))
        result.append(item)
    return result


def mark_scheduled_flow_dispatched(flow_id: str, user_id: int, next_run_at: str):
    with _conn() as c:
        cur = c.execute("""
            UPDATE flows
            SET next_run_at=?,
                last_scheduled_run_at=datetime('now'),
                updated_at=datetime('now')
            WHERE id=? AND user_id=?
        """, (next_run_at, flow_id, user_id))
        return cur.rowcount == 1


def claim_scheduled_flow_dispatch(
    flow_id: str,
    user_id: int,
    expected_next_run_at: str,
    next_run_at: str,
) -> bool:
    with _conn() as c:
        cur = c.execute("""
            UPDATE flows
            SET next_run_at=?,
                last_scheduled_run_at=?,
                updated_at=datetime('now')
            WHERE id=?
              AND user_id=?
              AND active=1
              AND next_run_at=?
        """, (next_run_at, expected_next_run_at, flow_id, user_id, expected_next_run_at))
        return cur.rowcount == 1


# ── Runs ──────────────────────────────────────────────────────────────────────

def save_run(run_id: str, flow_id: str, user_id: int, status: str):
    with _conn() as c:
        c.execute("INSERT INTO runs (id,flow_id,user_id,status) VALUES (?,?,?,?)",
                  (run_id, flow_id, user_id, status))


def update_run(run_id: str, status: str, result: dict):
    with _conn() as c:
        c.execute(
            "UPDATE runs SET status=?, result=?, updated_at=datetime('now') WHERE id=?",
            (status, json.dumps(result), run_id)
        )


def get_run(run_id: str, user_id: int) -> dict | None:
    with _conn() as c:
        row = c.execute(
            "SELECT * FROM runs WHERE id=? AND user_id=?", (run_id, user_id)
        ).fetchone()
    if not row: return None
    d = dict(row)
    if d["result"]: d["result"] = json.loads(d["result"])
    nodes = get_node_executions(run_id, user_id)
    counts = {}
    duration = 0.0
    for node in nodes:
        status = node.get("status") or "unknown"
        counts[status] = counts.get(status, 0) + 1
        duration += float(node.get("duration_ms") or 0)
    d["nodes"] = nodes
    d["node_status_counts"] = counts
    d["node_duration_ms"] = round(duration, 3)
    return d


def start_node_execution(
    run_id: str,
    user_id: int,
    flow_id: str,
    node_id: str,
    node_type: str,
    label: str,
    input_data: dict,
):
    with _conn() as c:
        c.execute("""
            INSERT INTO node_executions (
                run_id, user_id, flow_id, node_id, node_type, label,
                status, input, attempts, started_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, 'running', ?, 1, datetime('now'), datetime('now'))
            ON CONFLICT(run_id, node_id) DO UPDATE SET
                user_id=excluded.user_id,
                flow_id=excluded.flow_id,
                node_type=excluded.node_type,
                label=excluded.label,
                status='running',
                input=excluded.input,
                output=NULL,
                error=NULL,
                attempts=1,
                duration_ms=NULL,
                started_at=datetime('now'),
                finished_at=NULL,
                updated_at=datetime('now')
        """, (run_id, user_id, flow_id, node_id, node_type, label, _to_json(input_data or {})))


def mark_node_retry(run_id: str, node_id: str, attempt: int, error: str):
    with _conn() as c:
        c.execute("""
            UPDATE node_executions
            SET attempts = CASE WHEN attempts > ? THEN attempts ELSE ? END,
                error = ?,
                updated_at = datetime('now')
            WHERE run_id = ? AND node_id = ?
        """, (attempt, attempt, error, run_id, node_id))


def finish_node_execution(
    run_id: str,
    node_id: str,
    status: str,
    output: dict | None,
    error: str | None,
    duration_ms: float,
):
    with _conn() as c:
        c.execute("""
            UPDATE node_executions
            SET status = ?,
                output = ?,
                error = ?,
                duration_ms = ?,
                finished_at = datetime('now'),
                updated_at = datetime('now')
            WHERE run_id = ? AND node_id = ?
        """, (status, _to_json(output) if output is not None else None,
              error, duration_ms, run_id, node_id))


def get_node_executions(run_id: str, user_id: int) -> list[dict]:
    with _conn() as c:
        rows = c.execute("""
            SELECT id, run_id, user_id, flow_id, node_id, node_type, label, status,
                   input, output, error, attempts, duration_ms, started_at, finished_at, updated_at
            FROM node_executions
            WHERE run_id=? AND user_id=?
            ORDER BY id ASC
        """, (run_id, user_id)).fetchall()
    result = []
    for row in rows:
        item = dict(row)
        item["input"] = _json_or_none(item["input"])
        item["output"] = _json_or_none(item["output"])
        result.append(item)
    return result


def list_runs(
    user_id: int,
    limit: int = 50,
    flow_id: str | None = None,
    status: str | None = None,
) -> list[dict]:
    limit = max(1, min(int(limit or 50), 100))
    filters = ["r.user_id=?"]
    params: list = [user_id]
    if flow_id:
        filters.append("r.flow_id=?")
        params.append(flow_id)
    if status:
        filters.append("r.status=?")
        params.append(status)
    params.append(limit)
    with _conn() as c:
        rows = c.execute("""
            SELECT
                r.id,
                r.flow_id,
                r.user_id,
                r.status,
                r.created_at,
                r.updated_at,
                COUNT(ne.id) AS node_count,
                SUM(CASE WHEN ne.status='failed' THEN 1 ELSE 0 END) AS failed_node_count
            FROM runs r
            LEFT JOIN node_executions ne ON ne.run_id = r.id AND ne.user_id = r.user_id
            WHERE """ + " AND ".join(filters) + """
            GROUP BY r.id
            ORDER BY r.updated_at DESC, r.created_at DESC
            LIMIT ?
        """, params).fetchall()
    return [
        {
            **dict(row),
            "node_count": int(row["node_count"] or 0),
            "failed_node_count": int(row["failed_node_count"] or 0),
        }
        for row in rows
    ]


# ── Webhooks ──────────────────────────────────────────────────────────────────

def create_webhook(user_id: int, connector_id: str, flow_id: str, node_id: str) -> dict:
    wh_id  = str(uuid.uuid4())
    secret = uuid.uuid4().hex
    with _conn() as c:
        c.execute(
            "INSERT INTO webhooks (id,user_id,connector_id,flow_id,node_id,secret) VALUES (?,?,?,?,?,?)",
            (wh_id, user_id, connector_id, flow_id, node_id, secret)
        )
    return {"webhook_id": wh_id, "secret": secret,
            "url": f"/webhook/{wh_id}",
            "note": "Incluye el header X-FlowCraft-Secret en tus peticiones"}


def get_webhook(webhook_id: str) -> dict | None:
    with _conn() as c:
        row = c.execute("SELECT * FROM webhooks WHERE id=?", (webhook_id,)).fetchone()
    return dict(row) if row else None


def list_webhooks(user_id: int) -> list[dict]:
    with _conn() as c:
        rows = c.execute("SELECT * FROM webhooks WHERE user_id=?", (user_id,)).fetchall()
    return [dict(r) for r in rows]


def delete_webhook(webhook_id: str, user_id: int):
    with _conn() as c:
        c.execute("DELETE FROM webhooks WHERE id=? AND user_id=?", (webhook_id, user_id))
