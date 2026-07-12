# schemas/prediction.py — Request/Response Pydantic Models
# DEEPTRACE Backend
# ============================================================

from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum

class PredictionLabel(str, Enum):
    REAL = "REAL"
    FAKE = "FAKE"

class FaceResult(BaseModel):
    face_index      : int
    label           : PredictionLabel
    confidence      : float = Field(..., ge=0.0, le=1.0)
    real_probability: float = Field(..., ge=0.0, le=1.0)
    fake_probability: float = Field(..., ge=0.0, le=1.0)

class ImagePredictionResponse(BaseModel):
    filename         : str
    faces_detected   : int
    prediction       : PredictionLabel
    confidence       : float
    real_probability : float
    fake_probability : float
    faces            : List[FaceResult]
    inference_time_ms: float

class FrameResult(BaseModel):
    frame_number    : int
    timestamp_ms    : float
    label           : PredictionLabel
    confidence      : float
    fake_probability: float

class VideoPredictionResponse(BaseModel):
    filename            : str
    total_frames_analyzed: int
    fake_frame_count    : int
    real_frame_count    : int
    overall_prediction  : PredictionLabel
    overall_confidence  : float
    fake_frame_ratio    : float
    frames              : List[FrameResult]
    inference_time_ms   : float

class HealthResponse(BaseModel):
    status  : str
    version : str
    model   : str
    device  : str