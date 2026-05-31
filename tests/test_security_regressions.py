import asyncio
import inspect
import os
import sqlite3
import sys
import tempfile
import threading
import time
import unittest
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
TEST_DEPS = ROOT / ".testdeps"
try:
    if (TEST_DEPS / "fastapi" / "__init__.py").exists():
        sys.path.insert(0, str(TEST_DEPS))
except OSError:
    pass
sys.path.insert(0, str(ROOT))

os.environ.setdefault("JWT_SECRET", "x" * 32)
os.environ.setdefault("FLOWCRAFT_ENV", "development")

import auth
import db
import executor
import main
from connectors import oauth
from connectors.http.generic import HttpConnector
from fastapi import HTTPException
from fastapi.testclient import TestClient
from routes import webhooks
from settings import settings
import scheduler


@contextmanager
def temporary_db():
    old_path = settings.DB_PATH
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        settings.DB_PATH = str(Path(tmp) / "flowcraft.db")
        try:
            yield settings.DB_PATH
        finally:
            settings.DB_PATH = old_path


@contextmanager
def temporary_content_bot():
    old_path = os.environ.get("CONTENT_BOT_PATH")
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        root = Path(tmp)
        (root / "modules").mkdir()
        (root / "data").mkdir()
        os.environ["CONTENT_BOT_PATH"] = str(root)
        try:
            yield root
        finally:
            if old_path is None:
                os.environ.pop("CONTENT_BOT_PATH", None)
            else:
                os.environ["CONTENT_BOT_PATH"] = old_path


class _ExplodingAsyncClient:
    def __init__(self, *args, **kwargs):
        pass

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc, tb):
        return False

    async def get(self, *args, **kwargs):
        raise AssertionError("network should not be reached for blocked URL")

    async def request(self, *args, **kwargs):
        raise AssertionError("network should not be reached for blocked URL")

    async def post(self, *args, **kwargs):
        raise AssertionError("token exchange should not run for expired OAuth state")


class _SuccessfulTokenResponse:
    status_code = 200
    text = "ok"

    def json(self):
        return {
            "access_token": "access-123",
            "refresh_token": "refresh-123",
            "token_type": "Bearer",
            "scope": "scope-a",
            "expires_in": 3600,
        }


class _SuccessfulTokenAsyncClient:
    def __init__(self, *args, **kwargs):
        pass

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc, tb):
        return False

    async def post(self, *args, **kwargs):
        return _SuccessfulTokenResponse()


class SecurityRegressionTests(unittest.TestCase):
    def test_condition_allows_simple_whitelisted_expression(self):
        inputs = {"in": {"score": 12, "status": "ok"}}
        node = {"config": {"expr": "input['score'] >= 10 and input['status'] == 'ok'"}}

        result = asyncio.run(executor._handle_condition(node, inputs))

        self.assertEqual(result["true"], inputs["in"])
        self.assertIsNone(result["false"])

    def test_condition_fails_closed_for_code_execution_expression(self):
        inputs = {"in": {"score": 12}}
        node = {"config": {"expr": "__import__('os').system('echo pwned') or True"}}

        result = asyncio.run(executor._handle_condition(node, inputs))

        self.assertIsNone(result["true"])
        self.assertEqual(result["false"], inputs["in"])
        self.assertIn("error", result)

    def test_code_node_allows_only_whitelisted_content_bot_modules(self):
        with temporary_content_bot() as root:
            marker = root / "marker.txt"
            evil = root / "modules" / "evil.py"
            evil.write_text(
                "from pathlib import Path\n"
                f"Path({str(marker)!r}).write_text('executed')\n"
                "def run():\n"
                "    return 'ok'\n",
                encoding="utf-8",
            )

            result = asyncio.run(executor._handle_code({
                "config": {"script": "modules/evil.py", "fn": "run"}
            }, {}))

            self.assertFalse(marker.exists())
            self.assertIsNone(result["out"])
            self.assertIn("not allowed", result["error"].lower())

    def test_code_node_runs_allowed_script_inside_content_bot_path(self):
        with temporary_content_bot() as root:
            script = root / "modules" / "ideation.py"
            script.write_text(
                "def generate_ideas():\n"
                "    return ['safe idea']\n",
                encoding="utf-8",
            )

            result = asyncio.run(executor._handle_code({
                "config": {"script": "modules/ideation.py", "fn": "generate_ideas"}
            }, {}))

            self.assertEqual(result["out"], ["safe idea"])

    def test_storage_rejects_table_injection_and_preserves_database(self):
        with temporary_content_bot() as root:
            db_path = root / "data" / "content_bot.db"
            with sqlite3.connect(db_path) as conn:
                conn.execute("CREATE TABLE content_queue (id INTEGER PRIMARY KEY, title TEXT)")
                conn.execute("CREATE TABLE ideas (id INTEGER PRIMARY KEY, title TEXT)")
                conn.execute("INSERT INTO content_queue (title) VALUES ('ok')")

            result = asyncio.run(executor._handle_storage({
                "config": {"table": "content_queue; DROP TABLE ideas;--"}
            }, {}))

            self.assertEqual(result["out"], [])
            self.assertIn("not allowed", result["error"].lower())
            with sqlite3.connect(db_path) as conn:
                row = conn.execute(
                    "SELECT name FROM sqlite_master WHERE type='table' AND name='ideas'"
                ).fetchone()
            self.assertIsNotNone(row)

    def test_http_connector_blocks_private_and_metadata_urls_before_network(self):
        connector = HttpConnector()

        with patch("connectors.http.generic.httpx.AsyncClient", _ExplodingAsyncClient):
            result = asyncio.run(connector.execute(
                "get",
                {"url": "http://169.254.169.254/latest/meta-data"},
                {},
            ))

        self.assertEqual(result["status"], 0)
        self.assertIn("private", result["body"].lower())

    def test_executor_http_node_blocks_loopback_before_network(self):
        with patch("httpx.AsyncClient", _ExplodingAsyncClient):
            result = asyncio.run(executor._handle_http({
                "subtype": "GET",
                "config": {"url": "http://127.0.0.1/admin"},
            }, {}))

        self.assertIn("err", result)
        self.assertIn("private", result["err"].lower())

    def test_websocket_run_uses_authenticated_user_not_client_user_id(self):
        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            user = auth.create_user("alice", "password123")
            token = auth.create_jwt({"sub": "alice"}, timedelta(minutes=5))

            seen_user_ids = []
            scheduled = threading.Event()

            async def fake_run_task(run_id, flow, user_id, notify=None):
                seen_user_ids.append(user_id)
                scheduled.set()

            with patch.object(main, "_run_task", fake_run_task):
                with TestClient(main.app) as client:
                    with client.websocket_connect("/ws/test-client") as ws:
                        ws.send_json({"type": "auth", "token": token})
                        ws.send_json({
                            "type": "run",
                            "user_id": 999,
                            "flow": {"id": "flow-1", "nodes": [], "edges": []},
                        })
                        for _ in range(3):
                            msg = ws.receive_json()
                            if msg.get("type") == "run_started":
                                break

            self.assertTrue(scheduled.wait(1), "run task was not scheduled")
            self.assertEqual(seen_user_ids, [user["id"]])

    def test_webhook_secret_uses_constant_time_compare(self):
        source = inspect.getsource(webhooks.receive_webhook)

        self.assertIn("hmac.compare_digest", source)
        self.assertNotIn("x_flowcraft_secret != wh", source)

    def test_oauth_state_expires_and_does_not_reach_token_exchange(self):
        oauth._states.clear()
        oauth._states["old-state"] = {
            "connector_id": "gmail",
            "user_id": 1,
            "credential_name": "default",
            "created_at": time.time() - 601,
        }

        with patch("connectors.oauth.httpx.AsyncClient", _ExplodingAsyncClient):
            with self.assertRaises(HTTPException) as raised:
                asyncio.run(oauth.oauth_callback("gmail", "code", "old-state"))

        self.assertEqual(raised.exception.status_code, 400)
        self.assertIn("expirado", raised.exception.detail.lower())

    def test_oauth_start_url_uses_authenticated_api_call_and_creates_signed_state(self):
        oauth._states.clear()
        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            user = auth.create_user("oauth-user", "password123")
            token = auth.create_jwt({"sub": "oauth-user"}, timedelta(minutes=5))

            with patch.dict(os.environ, {"TIKTOK_CLIENT_KEY": "client-123"}):
                with TestClient(main.app) as client:
                    response = client.get(
                        "/oauth/start-url/tiktok?credential_name=default",
                        headers={"Authorization": f"Bearer {token}"},
                    )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertTrue(payload["auth_url"].startswith("https://www.tiktok.com/v2/auth/authorize/"))
        self.assertIn("client_id=client-123", payload["auth_url"])
        self.assertIn("state=", payload["auth_url"])
        self.assertEqual(payload["connector_id"], "tiktok")
        state = auth.verify_jwt(payload["state"])
        self.assertEqual(state["type"], "oauth_state")
        self.assertEqual(state["connector_id"], "tiktok")
        self.assertEqual(state["user_id"], user["id"])
        self.assertEqual(state["credential_name"], "default")

    def test_oauth_callback_does_not_depend_on_worker_memory_state(self):
        from connectors.vault import get_credential

        oauth._states.clear()
        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            user = auth.create_user("oauth-worker-user", "password123")
            token = auth.create_jwt({"sub": "oauth-worker-user"}, timedelta(minutes=5))

            with patch.dict(os.environ, {"TIKTOK_CLIENT_KEY": "client-123", "TIKTOK_CLIENT_SECRET": "secret-123"}):
                with TestClient(main.app) as client:
                    response = client.get(
                        "/oauth/start-url/tiktok?credential_name=default",
                        headers={"Authorization": f"Bearer {token}"},
                    )

                state = response.json()["state"]
                oauth._states.clear()
                with patch("connectors.oauth.httpx.AsyncClient", _SuccessfulTokenAsyncClient):
                    asyncio.run(oauth.oauth_callback("tiktok", "ok-code", state))

            saved = get_credential(user["id"], "tiktok", "default")

        self.assertEqual(saved["access_token"], "access-123")
        self.assertEqual(saved["refresh_token"], "refresh-123")

    def test_instagram_oauth_uses_business_login_scopes_without_google_params(self):
        from urllib.parse import parse_qs, urlparse

        oauth._states.clear()
        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            auth.create_user("instagram-oauth-user", "password123")
            token = auth.create_jwt({"sub": "instagram-oauth-user"}, timedelta(minutes=5))

            with patch.dict(os.environ, {"INSTAGRAM_APP_ID": "ig-client-123", "INSTAGRAM_APP_SECRET": "ig-secret"}):
                with TestClient(main.app) as client:
                    response = client.get(
                        "/oauth/start-url/instagram?credential_name=default",
                        headers={"Authorization": f"Bearer {token}"},
                    )

        self.assertEqual(response.status_code, 200)
        auth_url = response.json()["auth_url"]
        parsed = urlparse(auth_url)
        query = parse_qs(parsed.query)
        self.assertEqual(parsed.netloc, "www.instagram.com")
        self.assertEqual(query["client_id"], ["ig-client-123"])
        self.assertIn("instagram_business_basic", query["scope"][0])
        self.assertIn("instagram_business_content_publish", query["scope"][0])
        self.assertIn("instagram_business_manage_insights", query["scope"][0])
        self.assertNotIn("instagram_basic", query["scope"][0])
        self.assertEqual(query["enable_fb_login"], ["0"])
        self.assertEqual(query["force_authentication"], ["1"])
        self.assertNotIn("access_type", query)
        self.assertNotIn("prompt", query)

    def test_executor_retry_is_integrated_without_import_time_monkey_patch(self):
        source = inspect.getsource(executor)

        self.assertNotIn("FlowExecutor.execute =", source)
        self.assertIn("_with_retry", inspect.getsource(executor.FlowExecutor.execute))

    def test_sqlite_connections_use_wal_mode(self):
        with temporary_db():
            with db._conn() as conn:
                mode = conn.execute("PRAGMA journal_mode").fetchone()[0].lower()

        self.assertEqual(mode, "wal")

    def test_production_does_not_seed_hardcoded_admin_password(self):
        old_env = getattr(settings, "ENV", "development")
        with temporary_db():
            settings.ENV = "production"
            try:
                with self.assertRaises(RuntimeError) as raised:
                    auth.init_auth_db()
            finally:
                settings.ENV = old_env

        self.assertIn("primer usuario", str(raised.exception).lower())

    def test_app_installs_rate_limit_and_structured_request_logging_middlewares(self):
        middleware_names = {mw.cls.__name__ for mw in main.app.user_middleware}

        self.assertIn("RateLimitMiddleware", middleware_names)
        self.assertIn("RequestLoggingMiddleware", middleware_names)

    def test_health_checks_database_and_runtime_dependencies(self):
        with temporary_db():
            with TestClient(main.app) as client:
                response = client.get("/health")

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "ok")
        self.assertEqual(payload["checks"]["database"], "ok")
        self.assertGreaterEqual(payload["checks"]["connectors"], 1)

    def test_run_task_uses_concurrency_semaphore(self):
        source = inspect.getsource(main._run_task)

        self.assertIn("_run_semaphore", source)
        self.assertIn("async with _run_semaphore", source)

    def test_nginx_has_hsts_and_content_security_policy(self):
        nginx_conf = (ROOT / "nginx.conf").read_text(encoding="utf-8")

        self.assertIn("Strict-Transport-Security", nginx_conf)
        self.assertIn("Content-Security-Policy", nginx_conf)

    def test_run_task_persists_node_inputs_outputs_and_timings(self):
        flow = {
            "id": "flow-observe",
            "nodes": [
                {"id": "n1", "type": "trigger", "subtype": "Manual", "config": {}},
                {
                    "id": "n2",
                    "type": "condition",
                    "subtype": "Condition",
                    "config": {"expr": "input == True"},
                },
            ],
            "edges": [{"src": "n1", "sh": "triggered", "tgt": "n2", "th": "in"}],
        }

        with temporary_db():
            db.init_db()
            asyncio.run(main._run_task("run-observe", flow, 42))
            run = db.get_run("run-observe", 42)

        self.assertEqual(run["status"], "completed")
        self.assertIn("nodes", run)
        node_rows = {node["node_id"]: node for node in run["nodes"]}
        self.assertEqual(node_rows["n1"]["status"], "completed")
        self.assertEqual(node_rows["n1"]["output"]["triggered"], True)
        self.assertEqual(node_rows["n2"]["input"], {"in": True})
        self.assertEqual(node_rows["n2"]["output"]["true"], True)
        self.assertIsInstance(node_rows["n2"]["duration_ms"], (int, float))

    def test_executor_passes_out_through_edges_with_default_ok_handle(self):
        flow = {
            "id": "flow-dataflow",
            "nodes": [
                {"id": "ideas", "type": "ai", "subtype": "ai_generate_ideas", "config": {"credential_name": "E73"}},
                {"id": "copy", "type": "ai", "subtype": "ai_write_copy", "config": {"credential_name": "E73"}},
            ],
            "edges": [{"src": "ideas", "sh": "ok", "tgt": "copy", "th": "in"}],
        }
        seen_inputs = {}

        async def collect(_event):
            pass

        async def fake_run_ai_node(node, inputs, _credentials):
            seen_inputs[node["id"]] = dict(inputs)
            if node["id"] == "ideas":
                return {"out": "idea uno"}
            return {"out": f"copy de {inputs.get('in')}"}

        with patch("executor.resolve_credential", return_value={"api_key": "sk-test"}):
            with patch("executor.run_ai_node", side_effect=fake_run_ai_node):
                result = asyncio.run(executor.FlowExecutor(user_id=7).execute(flow, collect))

        self.assertEqual(seen_inputs["copy"], {"in": "idea uno"})
        self.assertEqual(result["copy"]["out"], "copy de idea uno")

    def test_executor_renders_connector_templates_from_previous_node_output(self):
        class FakeConnector:
            async def execute(self, action_id, params, _credentials):
                return {"ok": True, "action_id": action_id, "params": params}

        flow = {
            "id": "flow-templates",
            "nodes": [
                {"id": "copy", "type": "ai", "subtype": "ai_write_copy", "config": {"credential_name": "E73"}},
                {
                    "id": "telegram",
                    "type": "connector",
                    "subtype": "telegram_send",
                    "config": {
                        "connector_id": "telegram",
                        "action_id": "send_message",
                        "credential_name": "E73",
                        "params": {
                            "chat_id": "123",
                            "text": "{{out}} / {{copy}} / {{copy.out}}",
                        },
                    },
                },
            ],
            "edges": [{"src": "copy", "sh": "ok", "tgt": "telegram", "th": "in"}],
        }

        async def collect(_event):
            pass

        async def fake_run_ai_node(_node, _inputs, _credentials):
            return {"out": "copy final"}

        with patch("executor.resolve_credential", return_value={"api_key": "sk-test"}):
            with patch("executor.run_ai_node", side_effect=fake_run_ai_node):
                with patch.dict(executor.connector_registry, {"telegram": FakeConnector()}):
                    result = asyncio.run(executor.FlowExecutor(user_id=7).execute(flow, collect))

        params = result["telegram"]["params"]
        self.assertEqual(params["in"], "copy final")
        self.assertEqual(params["text"], "copy final / copy final / copy final")

    def test_run_detail_endpoint_returns_node_executions_for_owner_only(self):
        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            owner = auth.create_user("owner", "password123")
            auth.create_user("intruder", "password123")
            other_token = auth.create_jwt({"sub": "intruder"}, timedelta(minutes=5))
            owner_token = auth.create_jwt({"sub": "owner"}, timedelta(minutes=5))
            db.save_run("run-owned", "flow-1", owner["id"], "running")
            db.start_node_execution(
                "run-owned",
                owner["id"],
                "flow-1",
                "n1",
                "trigger",
                "Manual",
                {"payload": "in"},
            )
            db.finish_node_execution(
                "run-owned",
                "n1",
                "completed",
                {"payload": "out"},
                None,
                12.5,
            )
            db.update_run("run-owned", "completed", {"n1": {"payload": "out"}})

            with TestClient(main.app) as client:
                owner_response = client.get(
                    "/runs/run-owned",
                    headers={"Authorization": f"Bearer {owner_token}"},
                )
                other_response = client.get(
                    "/runs/run-owned",
                    headers={"Authorization": f"Bearer {other_token}"},
                )

        self.assertEqual(owner_response.status_code, 200)
        payload = owner_response.json()
        self.assertEqual(payload["nodes"][0]["node_id"], "n1")
        self.assertEqual(payload["nodes"][0]["input"], {"payload": "in"})
        self.assertEqual(payload["nodes"][0]["output"], {"payload": "out"})
        self.assertEqual(other_response.status_code, 404)

    def test_runs_endpoint_lists_recent_runs_with_node_counts_for_owner(self):
        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            owner = auth.create_user("runner", "password123")
            owner_token = auth.create_jwt({"sub": "runner"}, timedelta(minutes=5))
            db.save_run("run-1", "flow-1", owner["id"], "completed")
            db.start_node_execution("run-1", owner["id"], "flow-1", "n1", "trigger", "Manual", {})
            db.finish_node_execution("run-1", "n1", "completed", {"ok": True}, None, 3)
            db.save_run("run-other", "flow-1", 999, "completed")

            with TestClient(main.app) as client:
                response = client.get(
                    "/runs",
                    headers={"Authorization": f"Bearer {owner_token}"},
                )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(len(payload), 1)
        self.assertEqual(payload[0]["id"], "run-1")
        self.assertEqual(payload[0]["node_count"], 1)
        self.assertEqual(payload[0]["failed_node_count"], 0)

    def test_runs_endpoint_filters_by_flow_and_status(self):
        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            owner = auth.create_user("runfilter", "password123")
            token = auth.create_jwt({"sub": "runfilter"}, timedelta(minutes=5))
            db.save_run("run-flow-1-ok", "flow-1", owner["id"], "completed")
            db.save_run("run-flow-1-failed", "flow-1", owner["id"], "failed")
            db.save_run("run-flow-2-ok", "flow-2", owner["id"], "completed")

            with TestClient(main.app) as client:
                response = client.get(
                    "/runs?flow_id=flow-1&status=completed",
                    headers={"Authorization": f"Bearer {token}"},
                )

        self.assertEqual(response.status_code, 200)
        self.assertEqual([run["id"] for run in response.json()], ["run-flow-1-ok"])

    def test_run_detail_returns_status_counts_and_total_node_duration(self):
        with temporary_db():
            db.init_db()
            db.save_run("run-summary", "flow-1", 7, "failed")
            db.start_node_execution("run-summary", 7, "flow-1", "n1", "trigger", "Manual", {})
            db.finish_node_execution("run-summary", "n1", "completed", {"ok": True}, None, 12.5)
            db.start_node_execution("run-summary", 7, "flow-1", "n2", "http", "HTTP", {"url": "https://example.com"})
            db.finish_node_execution("run-summary", "n2", "failed", None, "boom", 4.5)

            run = db.get_run("run-summary", 7)

        self.assertEqual(run["node_status_counts"], {"completed": 1, "failed": 1})
        self.assertEqual(run["node_duration_ms"], 17.0)

    def test_replay_run_dispatches_current_saved_flow_for_owner(self):
        flow = {
            "id": "flow-replay",
            "name": "Replayable",
            "nodes": [{"id": "n1", "type": "trigger", "subtype": "Manual", "config": {}}],
            "edges": [],
        }
        dispatched = []

        def fake_schedule(run_id, flow_data, user_id):
            dispatched.append((run_id, flow_data, user_id))

        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            owner = auth.create_user("replay", "password123")
            token = auth.create_jwt({"sub": "replay"}, timedelta(minutes=5))
            db.save_flow("flow-replay", owner["id"], "Replayable", flow)
            db.save_run("run-original", "flow-replay", owner["id"], "completed")

            with patch.object(main, "_schedule_run", fake_schedule):
                with TestClient(main.app) as client:
                    response = client.post(
                        "/runs/run-original/replay",
                        headers={"Authorization": f"Bearer {token}"},
                    )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["source_run_id"], "run-original")
        self.assertEqual(payload["flow_id"], "flow-replay")
        self.assertEqual(payload["status"], "started")
        self.assertEqual(len(dispatched), 1)
        self.assertEqual(dispatched[0][0], payload["run_id"])
        self.assertEqual(dispatched[0][1]["id"], "flow-replay")
        self.assertEqual(dispatched[0][2], owner["id"])

    def test_save_flow_creates_incrementing_versions(self):
        first = {"id": "flow-versioned", "name": "V1", "nodes": [{"id": "n1"}], "edges": []}
        second = {"id": "flow-versioned", "name": "V2", "nodes": [{"id": "n1"}, {"id": "n2"}], "edges": []}

        with temporary_db():
            db.init_db()
            v1 = db.save_flow("flow-versioned", 7, "V1", first)
            v2 = db.save_flow("flow-versioned", 7, "V2", second)
            versions = db.get_flow_versions("flow-versioned", 7)

        self.assertEqual(v1, 1)
        self.assertEqual(v2, 2)
        self.assertEqual([item["version"] for item in versions], [2, 1])
        self.assertEqual(versions[0]["node_count"], 2)
        self.assertEqual(versions[1]["node_count"], 1)

    def test_granular_node_create_stores_canvas_coordinates(self):
        flow = {"id": "flow-api-nodes", "name": "API Nodes", "nodes": [], "edges": []}

        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            owner = auth.create_user("api-nodes", "password123")
            token = auth.create_jwt({"sub": "api-nodes"}, timedelta(minutes=5))
            db.save_flow("flow-api-nodes", owner["id"], "API Nodes", flow)

            with TestClient(main.app) as client:
                response = client.post(
                    "/flows/flow-api-nodes/nodes",
                    json={"type": "ai_generate_ideas", "config": {}, "position": {"x": 400, "y": 120}},
                    headers={"Authorization": f"Bearer {token}"},
                )
            saved = db.get_flow("flow-api-nodes", owner["id"])

        self.assertEqual(response.status_code, 201)
        node = response.json()["node"]
        self.assertEqual(node["x"], 400)
        self.assertEqual(node["y"], 120)
        self.assertEqual(node["position"], {"x": 400, "y": 120})
        self.assertEqual(saved["data"]["nodes"][0]["x"], 400)
        self.assertEqual(saved["data"]["nodes"][0]["y"], 120)

    def test_flow_export_is_portable_and_owner_scoped(self):
        flow = {"id": "flow-export", "name": "Export", "nodes": [{"id": "n1"}], "edges": []}

        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            owner = auth.create_user("exporter", "password123")
            other = auth.create_user("export-other", "password123")
            owner_token = auth.create_jwt({"sub": "exporter"}, timedelta(minutes=5))
            other_token = auth.create_jwt({"sub": "export-other"}, timedelta(minutes=5))
            db.save_flow("flow-export", owner["id"], "Export", flow)

            with TestClient(main.app) as client:
                owner_response = client.get(
                    "/flows/flow-export/export",
                    headers={"Authorization": f"Bearer {owner_token}"},
                )
                other_response = client.get(
                    "/flows/flow-export/export",
                    headers={"Authorization": f"Bearer {other_token}"},
                )

        self.assertEqual(owner_response.status_code, 200)
        payload = owner_response.json()
        self.assertEqual(payload["format"], "flowcraft.workflow.v1")
        self.assertEqual(payload["flow"]["id"], "flow-export")
        self.assertEqual(payload["flow"]["data"]["nodes"][0]["id"], "n1")
        self.assertEqual(payload["versions"][0]["version"], 1)
        self.assertEqual(other_response.status_code, 404)

    def test_flow_import_creates_new_id_when_source_id_conflicts(self):
        existing = {"id": "flow-import", "name": "Existing", "nodes": [{"id": "old"}], "edges": []}
        incoming = {
            "format": "flowcraft.workflow.v1",
            "flow": {
                "id": "flow-import",
                "name": "Incoming",
                "data": {"id": "flow-import", "name": "Incoming", "nodes": [{"id": "new"}], "edges": []},
            },
        }

        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            user = auth.create_user("importer", "password123")
            token = auth.create_jwt({"sub": "importer"}, timedelta(minutes=5))
            db.save_flow("flow-import", user["id"], "Existing", existing)

            with TestClient(main.app) as client:
                response = client.post(
                    "/flows/import",
                    json=incoming,
                    headers={"Authorization": f"Bearer {token}"},
                )
                original = client.get(
                    "/flows/flow-import",
                    headers={"Authorization": f"Bearer {token}"},
                ).json()

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertNotEqual(payload["id"], "flow-import")
        self.assertEqual(payload["imported"], True)
        self.assertEqual(payload["flow"]["data"]["id"], payload["id"])
        self.assertEqual(original["data"]["nodes"][0]["id"], "old")

    def test_restore_flow_version_replaces_current_data_and_creates_new_version(self):
        first = {"id": "flow-restore", "name": "V1", "nodes": [{"id": "n1"}], "edges": []}
        second = {"id": "flow-restore", "name": "V2", "nodes": [{"id": "n1"}, {"id": "n2"}], "edges": []}

        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            user = auth.create_user("restorer", "password123")
            token = auth.create_jwt({"sub": "restorer"}, timedelta(minutes=5))
            db.save_flow("flow-restore", user["id"], "V1", first)
            db.save_flow("flow-restore", user["id"], "V2", second)

            with TestClient(main.app) as client:
                response = client.post(
                    "/flows/flow-restore/versions/1/restore",
                    headers={"Authorization": f"Bearer {token}"},
                )
                current = client.get(
                    "/flows/flow-restore",
                    headers={"Authorization": f"Bearer {token}"},
                ).json()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["version"], 3)
        self.assertEqual(len(current["data"]["nodes"]), 1)
        self.assertEqual(current["data"]["name"], "V1")

    def test_activate_flow_persists_schedule_and_next_run(self):
        flow = {
            "id": "flow-scheduled",
            "name": "Scheduled",
            "nodes": [
                {
                    "id": "trigger-1",
                    "type": "trigger",
                    "subtype": "Schedule",
                    "config": {"cron": "0 8 * * 1", "enabled": True, "tz": "UTC"},
                }
            ],
            "edges": [],
        }

        with temporary_db():
            db.init_db()
            auth.init_auth_db()
            user = auth.create_user("scheduler", "password123")
            token = auth.create_jwt({"sub": "scheduler"}, timedelta(minutes=5))
            db.save_flow("flow-scheduled", user["id"], "Scheduled", flow)

            with patch("main._now_utc", return_value=datetime(2026, 5, 22, 12, 0, tzinfo=timezone.utc)):
                with TestClient(main.app) as client:
                    response = client.post(
                        "/flows/flow-scheduled/activation",
                        json={"active": True},
                        headers={"Authorization": f"Bearer {token}"},
                    )
                    detail = client.get(
                        "/flows/flow-scheduled",
                        headers={"Authorization": f"Bearer {token}"},
                    )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertTrue(payload["active"])
        self.assertEqual(payload["schedule"]["cron"], "0 8 * * 1")
        self.assertEqual(payload["next_run_at"], "2026-05-25T08:00:00+00:00")
        self.assertEqual(detail.json()["active"], True)

    def test_scheduler_tick_dispatches_due_active_flows_and_advances_next_run(self):
        flow = {
            "id": "flow-due",
            "name": "Due",
            "nodes": [
                {
                    "id": "trigger-1",
                    "type": "trigger",
                    "subtype": "Schedule",
                    "config": {"cron": "0 8 * * 1", "enabled": True, "tz": "UTC"},
                }
            ],
            "edges": [],
        }
        dispatched = []

        async def fake_dispatch(run_id, flow_data, user_id):
            dispatched.append((run_id, flow_data["id"], user_id))

        with temporary_db():
            db.init_db()
            db.save_flow("flow-due", 7, "Due", flow)
            db.set_flow_activation(
                "flow-due",
                7,
                True,
                {"node_id": "trigger-1", "cron": "0 8 * * 1", "tz": "UTC"},
                "2026-05-25T08:00:00+00:00",
            )

            asyncio.run(scheduler.run_scheduler_tick(
                datetime(2026, 5, 25, 8, 0, tzinfo=timezone.utc),
                fake_dispatch,
            ))
            updated = db.get_flow("flow-due", 7)

        self.assertEqual(len(dispatched), 1)
        self.assertEqual(dispatched[0][1], "flow-due")
        self.assertEqual(dispatched[0][2], 7)
        self.assertEqual(updated["next_run_at"], "2026-06-01T08:00:00+00:00")

    def test_scheduled_dispatch_claim_is_single_use(self):
        flow = {"id": "flow-claim", "name": "Claim", "nodes": [], "edges": []}

        with temporary_db():
            db.init_db()
            db.save_flow("flow-claim", 7, "Claim", flow)
            db.set_flow_activation(
                "flow-claim",
                7,
                True,
                {"node_id": "trigger-1", "cron": "0 8 * * 1", "tz": "UTC"},
                "2026-05-25T08:00:00+00:00",
            )

            first = db.claim_scheduled_flow_dispatch(
                "flow-claim",
                7,
                "2026-05-25T08:00:00+00:00",
                "2026-06-01T08:00:00+00:00",
            )
            second = db.claim_scheduled_flow_dispatch(
                "flow-claim",
                7,
                "2026-05-25T08:00:00+00:00",
                "2026-06-01T08:00:00+00:00",
            )

        self.assertTrue(first)
        self.assertFalse(second)

    def test_scheduler_accepts_sunday_as_zero_or_seven(self):
        now = datetime(2026, 5, 22, 12, 0, tzinfo=timezone.utc)

        self.assertEqual(
            scheduler.compute_next_run("0 9 * * 0", now, "UTC").isoformat(),
            "2026-05-24T09:00:00+00:00",
        )
        self.assertEqual(
            scheduler.compute_next_run("0 9 * * 7", now, "UTC").isoformat(),
            "2026-05-24T09:00:00+00:00",
        )


if __name__ == "__main__":
    unittest.main()
