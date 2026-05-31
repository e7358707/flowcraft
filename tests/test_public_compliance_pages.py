import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def _read_public_page(path: str) -> str:
    return (ROOT / "public" / path / "index.html").read_text(encoding="utf-8")


class CompliancePagesTests(unittest.TestCase):
    def test_privacy_policy_is_specific_to_flowcraft_and_meta(self):
        source = _read_public_page("privacy")

        required = [
            "Responsable del proyecto",
            "Datos de Meta e Instagram",
            "Instagram Business Account ID",
            "access token",
            "No vendemos datos personales",
            "No publicamos contenido ni accedemos a una cuenta social sin una accion configurada por el usuario",
            "https://flowcraftspace.com/data-deletion/",
        ]

        for phrase in required:
            self.assertIn(phrase, source)

        self.assertNotIn("plazo razonable", source.lower())

    def test_data_deletion_page_has_actionable_meta_instructions(self):
        source = _read_public_page("data-deletion")

        required = [
            "Data Deletion Instructions URL",
            "Desvincular FlowCraft desde Meta",
            "Eliminar datos guardados en FlowCraft",
            "Credenciales activas",
            "Copias de seguridad y logs tecnicos",
            "No elimina automaticamente contenido que ya fue publicado en Instagram, Facebook u otros servicios externos",
            "mailto:e735807@gmail.com?subject=Eliminar%20datos%20FlowCraft",
        ]

        for phrase in required:
            self.assertIn(phrase, source)

        self.assertNotIn("plazo razonable", source.lower())

    def test_terms_page_is_specific_and_meta_ready(self):
        source = _read_public_page("terms")

        required = [
            "Condiciones del servicio",
            "Terms of Service URL",
            "Uso permitido",
            "Automatizaciones y contenido",
            "Integraciones con Meta, Instagram y otros proveedores",
            "El usuario es responsable de contar con derechos, permisos y autorizaciones",
            "No esta permitido usar FlowCraft para spam, phishing, fraude",
            "https://flowcraftspace.com/privacy/",
            "https://flowcraftspace.com/data-deletion/",
        ]

        for phrase in required:
            self.assertIn(phrase, source)

        self.assertNotIn("lorem", source.lower())

    def test_meta_app_icon_asset_is_a_1024_png(self):
        icon = ROOT / "public" / "app-icon-1024.png"
        self.assertTrue(icon.exists())

        data = icon.read_bytes()
        self.assertEqual(data[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual(int.from_bytes(data[16:20], "big"), 1024)
        self.assertEqual(int.from_bytes(data[20:24], "big"), 1024)
        self.assertGreater(icon.stat().st_size, 1000)


if __name__ == "__main__":
    unittest.main()
