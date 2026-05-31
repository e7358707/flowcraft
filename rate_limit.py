import asyncio
import time
from collections import defaultdict, deque

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

from settings import settings


class InMemoryRateLimiter:
    def __init__(self):
        self._hits = defaultdict(deque)
        self._lock = asyncio.Lock()

    async def allow(self, key: str, limit: int, window_seconds: int) -> tuple[bool, int]:
        if limit <= 0 or window_seconds <= 0:
            return True, 0

        now = time.monotonic()
        async with self._lock:
            hits = self._hits[key]
            cutoff = now - window_seconds
            while hits and hits[0] <= cutoff:
                hits.popleft()
            if len(hits) >= limit:
                retry_after = max(1, int(window_seconds - (now - hits[0])))
                return False, retry_after
            hits.append(now)
            return True, 0


_limiter = InMemoryRateLimiter()


class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.url.path == "/health":
            return await call_next(request)

        limit, bucket = self._policy_for(request)
        client = request.client.host if request.client else "unknown"
        key = f"{client}:{bucket}"
        allowed, retry_after = await _limiter.allow(
            key,
            limit,
            settings.RATE_LIMIT_WINDOW_SECONDS,
        )
        if not allowed:
            return JSONResponse(
                {"detail": "Rate limit exceeded"},
                status_code=429,
                headers={"Retry-After": str(retry_after)},
            )
        return await call_next(request)

    def _policy_for(self, request: Request) -> tuple[int, str]:
        path = request.url.path
        method = request.method.upper()
        if path == "/auth/login" and method == "POST":
            return settings.RATE_LIMIT_LOGIN_MAX_REQUESTS, "auth-login"
        if method == "POST" and (path == "/run" or (path.startswith("/flows/") and path.endswith("/run"))):
            return settings.RATE_LIMIT_RUN_MAX_REQUESTS, "flow-run"
        return settings.RATE_LIMIT_MAX_REQUESTS, "global"
