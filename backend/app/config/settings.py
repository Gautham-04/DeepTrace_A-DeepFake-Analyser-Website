from pydantic_settings import BaseSettings
from typing import List, Optional
from pathlib import Path

class Settings(BaseSettings):
    # App
    app_name: str = 'DeepTrace'
    app_version: str = '2.0.0'
    app_env: str = 'development'
    debug: bool = False

    # Server
    host: str = '0.0.0.0'
    port: int = 8000
    workers: int = 4

    # Security
    secret_key: str
    allowed_origins: str = 'http://localhost:3000'
    max_file_size_mb: int = 500

    # Paths
    upload_dir: Path = Path('./uploads')
    output_dir: Path = Path('./outputs')
    weights_dir: Path = Path('./weights')
    log_dir: Path = Path('./logs')

    # Model Paths
    efficientnet_weights: Optional[Path] = None
    xception_weights: Optional[Path] = None
    swin_weights: Optional[Path] = None
    cnn_lstm_weights: Optional[Path] = None

    # Inference
    fake_threshold: float = 0.5
    high_confidence_threshold: float = 0.85

    # GPU
    use_gpu: bool = True
    cuda_device: int = 0

    # Video
    max_frames_per_video: int = 100
    frame_sample_rate: int = 5
    video_max_duration_seconds: int = 300

    class Config:
        env_file = '.env'
        env_file_encoding = 'utf-8'

# Singleton instance
settings = Settings()
