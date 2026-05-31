import inspect
import logging
import uuid
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import db

logger = logging.getLogger(__name__)


def _parse_field(field: str, minimum: int, maximum: int) -> set[int]:
    values = set()
    for part in str(field).split(","):
        part = part.strip()
        if not part:
            continue
        step = 1
        if "/" in part:
            part, raw_step = part.split("/", 1)
            step = max(1, int(raw_step))
        if part == "*":
            start, end = minimum, maximum
        elif "-" in part:
            raw_start, raw_end = part.split("-", 1)
            start, end = int(raw_start), int(raw_end)
        else:
            start = end = int(part)
        if start < minimum or end > maximum or start > end:
            raise ValueError(f"Invalid cron field: {field}")
        values.update(range(start, end + 1, step))
    if not values:
        raise ValueError(f"Invalid cron field: {field}")
    return values


def _cron_matches(moment: datetime, cron: str) -> bool:
    minute, hour, day, month, weekday = cron.split()
    cron_weekday = (moment.weekday() + 1) % 7
    weekday_values = _parse_field(weekday, 0, 7)
    if 7 in weekday_values:
        weekday_values.add(0)
    return (
        moment.minute in _parse_field(minute, 0, 59)
        and moment.hour in _parse_field(hour, 0, 23)
        and moment.day in _parse_field(day, 1, 31)
        and moment.month in _parse_field(month, 1, 12)
        and cron_weekday in weekday_values
    )


def compute_next_run(cron: str, now: datetime | None = None, tz: str = "UTC") -> datetime:
    parts = str(cron or "").split()
    if len(parts) != 5:
        raise ValueError("Cron must have five fields")

    zone = ZoneInfo(tz or "UTC")
    now = now or datetime.now(timezone.utc)
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    local = now.astimezone(zone).replace(second=0, microsecond=0) + timedelta(minutes=1)

    for _ in range(366 * 24 * 60):
        if _cron_matches(local, cron):
            return local.astimezone(timezone.utc)
        local += timedelta(minutes=1)
    raise ValueError("No matching run time found within one year")


def extract_flow_schedule(flow_data: dict) -> dict | None:
    for node in flow_data.get("nodes", []):
        cfg = node.get("config", {})
        if node.get("type") != "trigger" or not cfg.get("cron"):
            continue
        if cfg.get("enabled") is False:
            continue
        return {
            "node_id": node.get("id"),
            "cron": cfg.get("cron"),
            "tz": cfg.get("tz") or cfg.get("timezone") or "UTC",
        }
    return None


async def run_scheduler_tick(now: datetime | None = None, dispatch=None) -> list[str]:
    now = now or datetime.now(timezone.utc)
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)

    dispatched = []
    for flow in db.list_due_flows(now.isoformat()):
        try:
            schedule = flow.get("schedule") or {}
            next_run = compute_next_run(schedule["cron"], now, schedule.get("tz", "UTC"))
        except Exception:
            logger.exception("scheduled_flow_invalid", extra={"flow_id": flow.get("id")})
            db.set_flow_activation(flow["id"], flow["user_id"], False, None, None)
            continue

        claimed = db.claim_scheduled_flow_dispatch(
            flow["id"],
            flow["user_id"],
            flow["next_run_at"],
            next_run.isoformat(),
        )
        if not claimed:
            continue

        run_id = str(uuid.uuid4())
        dispatched.append(run_id)
        if dispatch:
            result = dispatch(run_id, flow["data"], flow["user_id"])
            if inspect.isawaitable(result):
                await result
    return dispatched
