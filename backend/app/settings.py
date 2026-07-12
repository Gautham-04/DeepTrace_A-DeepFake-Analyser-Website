from pydantic_settings import BaseSettings
from pathlib import Path
import os

class Settings(BaseSettings):
    # ── App ───────────────────────────────────────────────────
    APP_NAME    : str  = "DEEPTRACE API"
    APP_VERSION : str  = "1.0.0"
    DEBUG       : bool = False

    # ── Server ────────────────────────────────────────────────
    HOST        : str = "0.0.0.0"
    PORT        : int = 8000

    # ── Paths ─────────────────────────────────────────────────
    BASE_DIR     : Path = Path(__file__).resolve().parent.parent
    MODELS_DIR   : Path = BASE_DIR / "models"
    UPLOADS_DIR  : Path = BASE_DIR / "uploads"

    # ── Model filenames ───────────────────────────────────────
    ONNX_MODEL      : str = "deeptrace_swin_t.onnx"
    YUNET_MODEL     : str = "face_detection_yunet_2023mar.onnx"

    # ── Inference ─────────────────────────────────────────────
    CONFIDENCE_THRESHOLD  : float = 0.7
    FACE_PADDING          : float = 0.25
    CROP_SIZE             : int   = 224
    MAX_UPLOAD_MB         : int   = 100
    MAX_VIDEO_FRAMES      : int   = 60
    FRAME_SAMPLE_INTERVAL : int   = 15   # Extract 1 frame every N

    # ── Auth (optional JWT) ───────────────────────────────────
    SECRET_KEY  : str = "change-me-in-production"
    JWT_EXPIRE  : int = 60   # Minutes

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()

# Auto-create upload dir
settings.UPLOADS_DIR.mkdir(parents=True, exist_ok=True)