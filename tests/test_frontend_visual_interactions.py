import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend" / "FlowCraft.jsx"


class FrontendVisualInteractionTests(unittest.TestCase):
    def setUp(self):
        self.source = FRONTEND.read_text(encoding="utf-8")

    def test_toolbar_uses_cascading_action_menus(self):
        self.assertIn("function ActionMenu", self.source)
        self.assertIn("const TOOLBAR_GROUPS", self.source)
        self.assertIn('setOpenMenu(openMenu === menuId ? null : menuId)', self.source)
        self.assertRegex(self.source, r"Archivo[\s\S]+Guardar[\s\S]+Exportar[\s\S]+Importar")

    def test_keyboard_shortcuts_close_and_delete_safely(self):
        self.assertIn('window.addEventListener("keydown"', self.source)
        self.assertIn('e.key === "Escape"', self.source)
        self.assertIn('e.key === "Delete"', self.source)
        self.assertIn("isEditableTarget", self.source)
        self.assertIn("delNode(sel)", self.source)

    def test_editor_visual_scale_is_comfortable(self):
        self.assertRegex(self.source, r"const NODE_W = 260\b")
        self.assertRegex(self.source, r"const \[zoom,\s*setZoom\]\s*=\s*useState\(1\)")
        self.assertIn("width:260", self.source)
        self.assertIn("width:300", self.source)

    def test_light_theme_toggle_persists_preference(self):
        self.assertIn("FLOWCRAFT_THEME_KEY", self.source)
        self.assertIn('localStorage.getItem(FLOWCRAFT_THEME_KEY)', self.source)
        self.assertIn('localStorage.setItem(FLOWCRAFT_THEME_KEY, nextTheme)', self.source)
        self.assertIn("flowcraft-theme-light", self.source)
        self.assertIn("flowcraft-theme-dark", self.source)
        self.assertIn("Tema claro", self.source)
        self.assertIn("Tema oscuro", self.source)
        self.assertIn("onThemeToggle", self.source)

    def test_light_theme_reaches_canvas_nodes_and_dialogs(self):
        self.assertIn("--fc-modal-bg", self.source)
        self.assertIn("--fc-node-bg", self.source)
        self.assertIn("--fc-log-bg", self.source)
        self.assertIn("credentials-modal-backdrop", self.source)
        self.assertIn("credentials-modal-card", self.source)
        self.assertIn('fill="var(--fc-node-bg)"', self.source)
        self.assertIn('fill="var(--fc-handle-bg)"', self.source)
        self.assertIn("var(--fc-node-text)", self.source)
        self.assertIn("zoom-control-btn", self.source)
        self.assertIn("execution-log-panel", self.source)

    def test_light_theme_reaches_flows_manager(self):
        self.assertIn("flows-modal-backdrop", self.source)
        self.assertIn("flows-modal-card", self.source)
        self.assertIn("flows-modal-search", self.source)
        self.assertIn("flow-list-row", self.source)
        self.assertIn(".flowcraft-theme-light .flows-modal-card", self.source)

    def test_ai_flow_operator_has_guarded_permissions(self):
        self.assertIn("function AIFlowOperatorPanel", self.source)
        self.assertIn("buildAiFlowPlan", self.source)
        self.assertIn("IA Flow", self.source)
        self.assertIn("aiFlowPermissions", self.source)
        self.assertIn("Editar flujo", self.source)
        self.assertIn("Modificar credenciales", self.source)
        self.assertIn("Ejecutar prueba", self.source)
        self.assertIn("Abrir credenciales", self.source)
        self.assertIn("missingCredentials", self.source)
        self.assertIn("window.confirm(\"La IA va a ejecutar", self.source)
        self.assertIn("setShowAiFlow(true)", self.source)

    def test_manual_trigger_does_not_reuse_schedule_fields(self):
        self.assertIn('if (type === "trigger" && subtype === "Schedule")', self.source)
        self.assertIn('if (type === "trigger" && subtype === "Manual") return {};', self.source)
        self.assertIn('selNode.type === "trigger" && selNode.subtype !== "Schedule"', self.source)
        self.assertNotIn('subtype:"Manual", x:0, y:120, config:{ cron:', self.source)

    def test_new_nodes_use_offset_positioning(self):
        self.assertIn("NODE_INSERT_OFFSET_X", self.source)
        self.assertIn("NODE_INSERT_OFFSET_Y", self.source)
        self.assertIn("nextNodePosition", self.source)
        self.assertIn("setLastNodeDrop", self.source)

    def test_api_position_nodes_are_normalized_for_canvas(self):
        self.assertIn("function normalizeFlowNodes", self.source)
        self.assertIn("node.position?.x", self.source)
        self.assertIn("Number.isFinite(x)", self.source)
        self.assertIn("setNodes(normalizeFlowNodes(Array.isArray(data.nodes) ? data.nodes : []))", self.source)
        self.assertIn("const positionedNodes = normalizeFlowNodes(nextNodes);", self.source)

    def test_fit_to_screen_ignores_invalid_node_positions(self):
        self.assertIn("validCanvasNodes", self.source)
        self.assertIn("Number.isFinite(n.x) && Number.isFinite(n.y)", self.source)
        self.assertIn("Number.isFinite(newZoom)", self.source)

    def test_isolated_nodes_warn_before_execution(self):
        self.assertIn("getIsolatedNodes", self.source)
        self.assertIn("isolatedNodes.length", self.source)
        self.assertIn('window.confirm("Este flujo tiene nodos aislados', self.source)
        self.assertIn("run-warning-badge", self.source)

    def test_connections_have_larger_hit_zones_and_edge_hover(self):
        self.assertIn("connection-hit-zone", self.source)
        self.assertIn("setHoverEdgeId", self.source)
        self.assertIn("hoverEdgeId===e.id", self.source)
        self.assertIn("r={12}", self.source)

    def test_flow_title_can_be_renamed_inline_from_toolbar(self):
        self.assertIn("editingName", self.source)
        self.assertIn("onDoubleClick={() => setEditingName(true)}", self.source)
        self.assertIn('title="Click or double click to rename"', self.source)


if __name__ == "__main__":
    unittest.main()
