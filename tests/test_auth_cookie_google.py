import os
import sys
import tempfile
import unittest
from contextlib import contextmanager
from http.cookies import SimpleCookie
from pathlib import Path
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse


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
import main
from fastapi.testclient import TestClient
from settings import settings


@contextmanager
def temporary_db():
    old_path = settings.DB_PATH
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        settings.DB_PATH = str(Path(tmp) / "flowcraft.db")
        try:
            yield settings.DB_PATH
        finally:
            settings.DB_PATH = old_path


class _FakeGoogleResponse:
    def __init__(self, payload):
        self._payload = payload

    def raise_for_status(self):
        return None

    def json(self):
        return self._payload


class AuthCookieGoogleTests(unittest.TestCase):
    def test_login_sets_http_only_cookie_and_session_restores_user(self):
        with temporary_db():
            with TestClient(main.app) as client:
                client.post("/auth/register", json={"username": "cookie-user", "password": "password123"}).raise_for_status()
                client.post("/auth/logout").raise_for_status()

                response = client.post("/auth/login", json={"username": "cookie-user", "password": "password123"})
                self.assertEqual(response.status_code, 200)
                cookies = response.headers.get_list("set-cookie")
                joined = "\n".join(cookies)
                self.assertIn("flowcraft_access=", joined)
                self.assertIn("flowcraft_refresh=", joined)
                self.assertIn("HttpOnly", joined)
                self.assertIn("SameSite=lax", joined)

                session = client.get("/auth/session")
                self.assertEqual(session.status_code, 200)
                self.assertEqual(session.json()["username"], "cookie-user")

    def test_logout_clears_auth_cookies(self):
        with temporary_db():
            with TestClient(main.app) as client:
                client.post("/auth/register", json={"username": "logout-user", "password": "password123"}).raise_for_status()

                response = client.post("/auth/logout")
                self.assertEqual(response.status_code, 200)
                joined = "\n".join(response.headers.get_list("set-cookie"))
                self.assertIn("flowcraft_access=", joined)
                self.assertIn("flowcraft_refresh=", joined)
                self.assertIn("Max-Age=0", joined)

    def test_google_start_url_uses_configured_client_and_redirect_uri(self):
        old_base = settings.BASE_URL
        old_client = getattr(settings, "GOOGLE_CLIENT_ID", "")
        old_secret = getattr(settings, "GOOGLE_CLIENT_SECRET", "")
        settings.BASE_URL = "https://flowcraftspace.com"
        settings.GOOGLE_CLIENT_ID = "google-client-id"
        settings.GOOGLE_CLIENT_SECRET = "google-secret"
        try:
            with temporary_db():
                with TestClient(main.app) as client:
                    response = client.get("/auth/google/start-url")
                    self.assertEqual(response.status_code, 200)
                    auth_url = response.json()["auth_url"]
        finally:
            settings.BASE_URL = old_base
            settings.GOOGLE_CLIENT_ID = old_client
            settings.GOOGLE_CLIENT_SECRET = old_secret

        parsed = urlparse(auth_url)
        query = parse_qs(parsed.query)
        self.assertEqual(parsed.netloc, "accounts.google.com")
        self.assertEqual(query["client_id"], ["google-client-id"])
        self.assertEqual(query["redirect_uri"], ["https://flowcraftspace.com/auth/google/callback"])
        self.assertIn("openid", query["scope"][0])
        self.assertIn("email", query["scope"][0])
        self.assertIn(query["state"][0], auth._google_states)

    def test_google_callback_creates_cookie_session_for_google_email(self):
        old_base = settings.BASE_URL
        old_client = getattr(settings, "GOOGLE_CLIENT_ID", "")
        old_secret = getattr(settings, "GOOGLE_CLIENT_SECRET", "")
        settings.BASE_URL = "https://flowcraftspace.com"
        settings.GOOGLE_CLIENT_ID = "google-client-id"
        settings.GOOGLE_CLIENT_SECRET = "google-secret"
        try:
            with temporary_db():
                with TestClient(main.app) as client:
                    start = client.get("/auth/google/start-url").json()["auth_url"]
                    state = parse_qs(urlparse(start).query)["state"][0]

                    with patch("auth.httpx.post", return_value=_FakeGoogleResponse({"access_token": "ya29.token"})), \
                         patch("auth.httpx.get", return_value=_FakeGoogleResponse({"email": "owner@example.com", "email_verified": True})):
                        callback = client.get(f"/auth/google/callback?code=ok-code&state={state}", follow_redirects=False)

                    self.assertIn(callback.status_code, {302, 307})
                    cookie_headers = callback.headers.get_list("set-cookie")
                    joined = "\n".join(cookie_headers)
                    self.assertIn("flowcraft_access=", joined)

                    cookies = SimpleCookie()
                    for header in cookie_headers:
                        cookies.load(header)
                    client.cookies.set("flowcraft_access", cookies["flowcraft_access"].value)
                    client.cookies.set("flowcraft_refresh", cookies["flowcraft_refresh"].value)
                    session = client.get("/auth/session")
                    self.assertEqual(session.status_code, 200)
                    self.assertEqual(session.json()["username"], "owner@example.com")
        finally:
            settings.BASE_URL = old_base
            settings.GOOGLE_CLIENT_ID = old_client
            settings.GOOGLE_CLIENT_SECRET = old_secret


if __name__ == "__main__":
    unittest.main()
