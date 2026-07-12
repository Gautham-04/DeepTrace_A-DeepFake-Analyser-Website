# main.py — FastAPI application entry point
# DEEPTRACE Backend
# ============================================================

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.settings import settings
from app.core.model_loader import model_loader
from app.core.logger import get_logger
from app.middleware.logging_middleware import RequestLoggingMiddleware
from app.routers import predict, health

log = get_logger("startup")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ───────────────────────────────────────────────
    log.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    model_loader.initialize()
    log.info("Models loaded — ready to serve")
    yield
    # ── Shutdown ──────────────────────────────────────────────
    log.info("Shutting down")

app = FastAPI(
    title       = settings.APP_NAME,
    version     = settings.APP_VERSION,
    description = "Deepfake Detection API powered by Swin Transformer + YuNet",
    lifespan    = lifespan,
)

# ── CORS ──────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins    = ["*"],   # Restrict in production
    allow_methods    = ["*"],
    allow_headers    = ["*"],
    allow_credentials= True,
)
app.add_middleware(RequestLoggingMiddleware)

# ── Routers ───────────────────────────────────────────────────
app.include_router(health.router)
app.include_router(predict.router)

@app.get("/")
def root():
    return {"message": f"{settings.APP_NAME} is running", "docs": "/docs"}