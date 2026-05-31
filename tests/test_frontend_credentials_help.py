import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend" / "FlowCraft.jsx"


class CredentialHelpUiTests(unittest.TestCase):
    def setUp(self):
        self.source = FRONTEND.read_text(encoding="utf-8")

    def test_all_visible_connectors_have_credential_guides(self):
        connector_block = re.search(r"const CONNECTORS = \{(?P<body>.*?)\n\};", self.source, re.S)
        guide_block = re.search(r"const CREDENTIAL_GUIDES = \{(?P<body>.*?)\n\};", self.source, re.S)
        self.assertIsNotNone(connector_block)
        self.assertIsNotNone(guide_block)

        connector_ids = set(re.findall(r"^\s+([a-z_]+):\s*\{", connector_block.group("body"), re.M))
        guide_ids = set(re.findall(r"^\s+([a-z_]+):\s*\{", guide_block.group("body"), re.M))
        self.assertTrue(connector_ids)
        self.assertEqual(connector_ids, guide_ids)

    def test_credentials_panel_renders_step_by_step_help(self):
        self.assertIn("Como conseguir la credencial", self.source)
        self.assertIn("Callback URL", self.source)
        self.assertIn("guide.steps.map", self.source)

    def test_connection_status_labels_are_visible(self):
        self.assertIn("Conectado", self.source)
        self.assertIn("Sin credencial", self.source)
        self.assertIn("credentialTargetHasCred", self.source)

    def test_credentials_panel_scroll_areas_can_shrink(self):
        self.assertIn('className="credentials-panel-body"', self.source)
        self.assertIn('className="credentials-panel-list"', self.source)
        self.assertIn('className="credentials-panel-form"', self.source)
        self.assertIn(".credentials-panel-body{min-height:0", self.source)
        self.assertIn(".credentials-panel-form{min-height:0", self.source)


if __name__ == "__main__":
    unittest.main()
