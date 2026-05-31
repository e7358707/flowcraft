import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend" / "FlowCraft.jsx"


class FrontendAuthExperienceTests(unittest.TestCase):
    def setUp(self):
        self.source = FRONTEND.read_text(encoding="utf-8")

    def test_api_fetch_sends_cookies_and_root_restores_cookie_session(self):
        self.assertIn('credentials:"include"', self.source)
        self.assertIn('"/auth/session"', self.source)
        self.assertIn("setBooting", self.source)

    def test_login_screen_has_google_sign_in_entrypoint(self):
        self.assertIn('"/auth/google/start-url"', self.source)
        self.assertIn("Continuar con Google", self.source)
        self.assertIn("startGoogleLogin", self.source)

    def test_login_screen_requires_privacy_and_cookie_acknowledgement(self):
        self.assertIn("Aviso de privacidad y cookies", self.source)
        self.assertIn('localStorage.getItem("flowcraft_policy_ack")', self.source)
        self.assertIn('localStorage.setItem("flowcraft_policy_ack"', self.source)
        self.assertNotIn('localStorage.removeItem("flowcraft_policy_ack")', self.source)
        self.assertIn("Politicas aceptadas", self.source)
        self.assertIn("Solo consulta", self.source)
        self.assertIn("cookies esenciales de sesion", self.source)
        self.assertIn('href="/privacy/"', self.source)
        self.assertIn('href="/terms/"', self.source)
        self.assertIn('href="/data-deletion/"', self.source)
        self.assertIn("Primero acepta el aviso de privacidad y cookies.", self.source)

    def test_admin_button_opens_account_menu(self):
        self.assertIn("function UserAccountMenu", self.source)
        self.assertIn("setUserMenuOpen", self.source)
        self.assertIn("Cambiar contraseña", self.source)
        self.assertIn("Salir", self.source)
        self.assertIn("onChangePassword", self.source)

    def test_canvas_uses_degraded_grid_background(self):
        self.assertIn("flowcraft-canvas-bg", self.source)
        self.assertIn("radial-gradient(circle at", self.source)
        self.assertIn("linear-gradient(rgba(255,85,0,.07)", self.source)


if __name__ == "__main__":
    unittest.main()
