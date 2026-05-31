import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "index.html"
FAVICON = ROOT / "public" / "favicon.svg"


class FrontendFaviconTests(unittest.TestCase):
    def test_index_references_flowcraft_svg_favicon(self):
        html = INDEX.read_text(encoding="utf-8")
        self.assertIn('rel="icon"', html)
        self.assertIn('type="image/svg+xml"', html)
        self.assertIn('href="/favicon.svg"', html)

    def test_favicon_uses_flowcraft_logo_mark(self):
        svg = FAVICON.read_text(encoding="utf-8")
        self.assertIn('viewBox="0 0 64 64"', svg)
        self.assertIn("#FF5500", svg)
        self.assertIn("flowcraft", svg.lower())


if __name__ == "__main__":
    unittest.main()
