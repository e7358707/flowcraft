"""
connectors/registry.py — Registro central de conectores.

Auto-importa todos los conectores y los expone por ID.
Para agregar un conector nuevo: crear la clase y registrarla aquí.
"""

from connectors.base import BaseConnector

# ── Import all connectors ─────────────────────────────────────────────────────
from connectors.social.twitter        import TwitterConnector
from connectors.social.instagram      import InstagramConnector
from connectors.social.facebook_pages import FacebookPagesConnector
from connectors.social.tiktok         import TikTokConnector
from connectors.google.gmail      import GmailConnector
from connectors.google.drive      import DriveConnector
from connectors.google.calendar   import CalendarConnector
from connectors.messaging.slack   import SlackConnector
from connectors.messaging.discord import DiscordConnector
from connectors.messaging.telegram import TelegramConnector
from connectors.productivity.notion    import NotionConnector
from connectors.productivity.airtable  import AirtableConnector
from connectors.productivity.sheets    import SheetsConnector
from connectors.http.generic      import HttpConnector

# ── Registry ──────────────────────────────────────────────────────────────────

_CONNECTORS: list[BaseConnector] = [
    TwitterConnector(),
    InstagramConnector(),
    FacebookPagesConnector(),
    TikTokConnector(),
    GmailConnector(),
    DriveConnector(),
    CalendarConnector(),
    SlackConnector(),
    DiscordConnector(),
    TelegramConnector(),
    NotionConnector(),
    AirtableConnector(),
    SheetsConnector(),
    HttpConnector(),
]

connector_registry: dict[str, BaseConnector] = {c.id: c for c in _CONNECTORS}


def get_all_metadata() -> list[dict]:
    return [c.metadata() for c in _CONNECTORS]


def get_by_category() -> dict[str, list[dict]]:
    result = {}
    for c in _CONNECTORS:
        result.setdefault(c.category, []).append(c.metadata())
    return result
