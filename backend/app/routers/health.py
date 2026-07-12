# routers/health.py — /health endpoint
# DEEPTRACE Backend
# ============================================================

from fastapi import APIRouter
import onnxruntime as ort
from app.schemas.prediction import HealthResponse
from app.settings import settings
from app.core.model_loader import model_loader

router = APIRouter(tags=["Health"])

@router.get("/health", response_model=HealthResponse)
def health():
    providers = model_loader.session.get_providers()
    device    = "GPU" if "CUDAExecutionProvider" in providers else "CPU"
    return HealthResponse(
        status  = "ok",
        version = settings.APP_VERSION,
        model   = settings.ONNX_MODEL,
        device  = device,
    )