# middleware/logging_middleware.py — Request/response logging
# DEEPTRACE Backend
# ============================================================

import time
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from app.core.logger import get_logger

log = get_logger("http")

class RequestLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        t0       = time.perf_counter()
        response = await call_next(request)
        dt_ms    = (time.perf_counter() - t0) * 1000
        log.info(
            f"{request.method} {request.url.path} → "
            f"{response.status_code} [{dt_ms:.1f}ms]"
        )
        return response