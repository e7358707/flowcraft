import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend" / "FlowCraft.jsx"


class AiCredentialUiTests(unittest.TestCase):
    def setUp(self):
        self.source = FRONTEND.read_text(encoding="utf-8")

    def test_ai_providers_are_visible_in_credentials_panel(self):
        for provider_id in [
            "ai_openai",
            "ai_claude",
            "ai_gemini",
            "ai_grok",
            "ai_deepseek",
            "ai_kimi",
            "ai_openrouter",
            "ai_custom",
        ]:
            self.assertIn(f"{provider_id}:", self.source)

        self.assertIn("IA / Modelos", self.source)
        self.assertIn("OpenRouter", self.source)

    def test_ai_and_content_bot_nodes_have_provider_fields(self):
        cfg_block = re.search(r"const CFG_FIELDS = \{(?P<body>.*?)\n\};", self.source, re.S)
        self.assertIsNotNone(cfg_block)
        body = cfg_block.group("body")

        for key in ["provider_id", "credential_name", "model", "prompt"]:
            self.assertIn(f'key:"{key}"', body)

        self.assertIn("Motor IA", self.source)
        self.assertIn("Motor imagen", self.source)

    def test_ai_provider_status_is_visible_in_editor(self):
        self.assertIn("credentialStatusLabel", self.source)
        self.assertIn("Habilitada", self.source)
        self.assertIn("Falta API key", self.source)
        self.assertIn("setCredentialStatus", self.source)

    def test_run_validation_checks_exact_saved_credential_names(self):
        self.assertIn("credentialExists", self.source)
        self.assertIn("credencial no guardada", self.source)
        self.assertIn("AI node", self.source)
        self.assertIn("Connector node", self.source)

    def test_credentials_disconnect_removes_usable_credentials_not_server_config(self):
        self.assertIn("usableCredentialNames", self.source)
        self.assertIn('c.name !== "server_config"', self.source)
        self.assertIn("await apiFetch(`/credentials/${cid}`", self.source)
        self.assertNotIn("await apiFetch(`/credentials/${cid}/${credName}`", self.source)

    def test_credentials_name_does_not_bleed_between_services(self):
        self.assertIn('setCredName("default")', self.source)
        self.assertIn("const names = usableCredentialNames(list);", self.source)
        self.assertIn('setCredName(names[0] || "default")', self.source)
        self.assertIn("const normalizedCredName", self.source)


if __name__ == "__main__":
    unittest.main()
