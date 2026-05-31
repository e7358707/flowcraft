import asyncio
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

os.environ.setdefault("JWT_SECRET", "x" * 32)
os.environ.setdefault("FLOWCRAFT_ENV", "development")

from settings import settings


class AiProviderCredentialTests(unittest.TestCase):
    def test_ai_provider_catalog_covers_supported_services(self):
        from ai_providers import AI_PROVIDERS, get_ai_provider_specs

        expected = {
            "ai_openai",
            "ai_claude",
            "ai_gemini",
            "ai_grok",
            "ai_deepseek",
            "ai_kimi",
            "ai_openrouter",
            "ai_custom",
        }

        self.assertEqual(expected, set(AI_PROVIDERS))
        specs = get_ai_provider_specs()
        for provider_id in expected:
            self.assertIn("api_key", [field["key"] for field in specs[provider_id]["fields"]])
            self.assertIn("default_model", specs[provider_id])

    def test_connectors_route_accepts_ai_provider_credentials(self):
        from routes.connectors import is_supported_credential_target

        self.assertTrue(is_supported_credential_target("ai_claude"))
        self.assertTrue(is_supported_credential_target("ai_openrouter"))
        self.assertFalse(is_supported_credential_target("not_a_real_provider"))

    def test_delete_connector_credentials_preserves_server_config(self):
        import db
        from connectors.vault import (
            delete_connector_credentials,
            init_vault_db,
            list_credentials,
            save_credential,
        )

        old_path = settings.DB_PATH
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            settings.DB_PATH = str(Path(tmp) / "flowcraft.db")
            try:
                db.init_db()
                init_vault_db()
                save_credential(1, "telegram", "default", {"bot_token": "one"})
                save_credential(1, "telegram", "prod", {"bot_token": "two"})
                save_credential(1, "telegram", "server_config", {"client_id": "keep"})

                deleted = delete_connector_credentials(1, "telegram")
                remaining = list_credentials(1, "telegram")
            finally:
                settings.DB_PATH = old_path

        self.assertEqual(deleted, 2)
        self.assertEqual([item["name"] for item in remaining], ["server_config"])

    def test_save_ai_provider_rejects_missing_api_key(self):
        import db
        from fastapi import HTTPException
        from routes.connectors import CredentialBody, save_creds
        from connectors.vault import init_vault_db, list_credentials

        old_path = settings.DB_PATH
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            settings.DB_PATH = str(Path(tmp) / "flowcraft.db")
            try:
                db.init_db()
                init_vault_db()
                with self.assertRaises(HTTPException) as raised:
                    asyncio.run(save_creds(
                        "ai_gemini",
                        CredentialBody(name="E73", credentials={"api_key": "", "model": "gemini-2.0-flash"}),
                        user={"id": 1},
                    ))
                saved = list_credentials(1, "ai_gemini")
            finally:
                settings.DB_PATH = old_path

        self.assertEqual(raised.exception.status_code, 422)
        self.assertEqual(saved, [])

    def test_save_connector_rejects_empty_required_fields(self):
        import db
        from fastapi import HTTPException
        from routes.connectors import CredentialBody, save_creds
        from connectors.vault import init_vault_db, list_credentials

        old_path = settings.DB_PATH
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            settings.DB_PATH = str(Path(tmp) / "flowcraft.db")
            try:
                db.init_db()
                init_vault_db()
                with self.assertRaises(HTTPException) as raised:
                    asyncio.run(save_creds(
                        "telegram",
                        CredentialBody(name="default", credentials={"bot_token": " ", "chat_id": ""}),
                        user={"id": 1},
                    ))
                saved = list_credentials(1, "telegram")
            finally:
                settings.DB_PATH = old_path

        self.assertEqual(raised.exception.status_code, 422)
        self.assertEqual(saved, [])

    def test_ai_node_uses_selected_provider_credential(self):
        import executor

        async def fake_run_ai_node(node, inputs, credentials):
            return {
                "out": f"{node['config']['provider_id']}:{credentials['api_key']}",
                "model": node["config"]["model"],
            }

        flow = {
            "nodes": [
                {
                    "id": "ai1",
                    "type": "ai",
                    "subtype": "Generate Ideas",
                    "config": {
                        "provider_id": "ai_claude",
                        "credential_name": "prod",
                        "model": "claude-test",
                    },
                }
            ],
            "edges": [],
        }
        events = []

        async def collect(event):
            events.append(event)

        with patch("executor.resolve_credential", return_value={"api_key": "sk-test"}) as resolve:
            with patch("executor.run_ai_node", side_effect=fake_run_ai_node):
                result = asyncio.run(executor.FlowExecutor(user_id=7).execute(flow, collect))

        resolve.assert_called_once_with(7, "ai_claude", "prod")
        self.assertEqual(result["ai1"]["out"], "ai_claude:sk-test")
        self.assertEqual(result["ai1"]["model"], "claude-test")

    def test_ai_node_without_provider_uses_frontend_default_provider(self):
        import executor

        flow = {
            "nodes": [
                {
                    "id": "ai1",
                    "type": "ai",
                    "subtype": "Generate Ideas",
                    "config": {"credential_name": "default"},
                }
            ],
            "edges": [],
        }

        async def collect(_event):
            pass

        async def fake_run_ai_node(_node, _inputs, _credentials):
            return {"out": "ok"}

        with patch("executor.resolve_credential", return_value={"api_key": "sk-test"}) as resolve:
            with patch("executor.run_ai_node", side_effect=fake_run_ai_node):
                asyncio.run(executor.FlowExecutor(user_id=7).execute(flow, collect))

        resolve.assert_called_once_with(7, "ai_openai", "default")

    def test_ai_node_uses_shared_saved_credential_resolver(self):
        import executor

        flow = {
            "nodes": [
                {
                    "id": "ideas",
                    "type": "ai",
                    "subtype": "ai_generate_ideas",
                    "config": {"provider_id": "openai", "credential_name": "E73"},
                }
            ],
            "edges": [],
        }

        async def collect(_event):
            pass

        async def fake_run_ai_node(_node, _inputs, credentials):
            return {"out": credentials["api_key"]}

        with patch("executor.resolve_credential", return_value={"api_key": "sk-shared"}) as resolve:
            with patch("executor.run_ai_node", side_effect=fake_run_ai_node):
                result = asyncio.run(executor.FlowExecutor(user_id=7).execute(flow, collect))

        resolve.assert_called_once_with(7, "ai_openai", "E73")
        self.assertEqual(result["ideas"]["out"], "sk-shared")

    def test_ai_generate_ideas_resolves_openai_credential_alias_by_name(self):
        import db
        import executor
        from connectors.vault import init_vault_db, save_credential

        captured = {}

        async def fake_run_ai_node(node, inputs, credentials):
            captured["credentials"] = credentials
            return {"out": "ideas ok", "api_key": credentials["api_key"]}

        flow = {
            "nodes": [
                {
                    "id": "ideas",
                    "type": "ai",
                    "subtype": "ai_generate_ideas",
                    "config": {
                        "provider_id": "ai_openai",
                        "credential_name": "E73",
                        "model": "gpt-4o-mini",
                    },
                }
            ],
            "edges": [],
        }

        old_path = settings.DB_PATH
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            settings.DB_PATH = str(Path(tmp) / "flowcraft.db")
            try:
                db.init_db()
                init_vault_db()
                save_credential(1, "openai", "E73", {"api_key": "sk-e73"})

                async def collect(_event):
                    pass

                with patch("executor.run_ai_node", side_effect=fake_run_ai_node):
                    result = asyncio.run(executor.FlowExecutor(user_id=1).execute(flow, collect))
            finally:
                settings.DB_PATH = old_path

        self.assertNotIn("error", result["ideas"])
        self.assertEqual(captured["credentials"]["api_key"], "sk-e73")
        self.assertEqual(result["ideas"]["out"], "ideas ok")

    def test_content_bot_image_gen_uses_ai_provider_credential(self):
        import executor

        async def fake_run_ai_node(node, inputs, credentials):
            return {"out": "https://image.example/generated.png", "kind": "image"}

        node = {
            "id": "img1",
            "type": "content_bot",
            "subtype": "Image Gen",
            "config": {
                "provider_id": "ai_openai",
                "credential_name": "default",
                "model": "gpt-image-test",
                "prompt": "neon workflow dashboard",
            },
        }

        with patch("executor.resolve_credential", return_value={"api_key": "sk-img"}):
            with patch("executor.run_ai_node", side_effect=fake_run_ai_node):
                result = asyncio.run(executor._handle_content_bot(node, {}, user_id=8))

        self.assertEqual(result["kind"], "image")
        self.assertIn("generated.png", result["out"])


if __name__ == "__main__":
    unittest.main()
