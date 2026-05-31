"""
notifications.py — Alertas de fallos de flujos programados via Telegram.

Configurar con:
  FLOWCRAFT_NOTIFY_TELEGRAM_TOKEN=<bot_token>
  FLOWCRAFT_NOTIFY_TELEGRAM_CHAT_ID=<chat_id>

Si no están definidos, las notificaciones se omiten silenciosamente.
"""
import logging
import os
from datetime import datetime, timezone

logger = logging.getLogger(__name__)


async def notify_failure(flow_name: str, run_id: str, error: str, flow_id: str = "") -> None:
    token   = os.getenv("FLOWCRAFT_NOTIFY_TELEGRAM_TOKEN", "")
    chat_id = os.getenv("FLOWCRAFT_NOTIFY_TELEGRAM_CHAT_ID", "")
    if not token or not chat_id:
        return

    name       = flow_name or flow_id or "unknown"
    short_id   = run_id[:8] if run_id else "?"
    error_text = str(error)[:400]
    timestamp  = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")

    text = (
        "[FlowCraft] Flow failed\n\n"
        f"Flow:  {name}\n"
        f"Run:   {short_id}\n"
        f"Error: {error_text}\n"
        f"Time:  {timestamp} UTC"
    )

    try:
        import httpx
        async with httpx.AsyncClient() as client:
            await client.post(
                f"https://api.telegram.org/bot{token}/sendMessage",
                json={"chat_id": chat_id, "text": text},
                timeout=10,
            )
    except Exception:
        logger.exception("telegram_notify_failed")
