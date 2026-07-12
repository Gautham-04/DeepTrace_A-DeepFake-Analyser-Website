# routers/predict.py — /predict endpoints
# DEEPTRACE Backend
# ============================================================

import cv2
import uuid
import os
import time
import aiofiles
import numpy as np
from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from pathlib import Path

from app.settings import settings
from app.schemas.prediction import (
    ImagePredictionResponse, VideoPredictionResponse,
    PredictionLabel, FaceResult
)
from app.services.face_detection import detect_and_crop_faces
from app.services.inference import predict_single
from app.services.video_pipeline import analyze_video
from app.core.logger import get_logger

router = APIRouter(prefix="/predict", tags=["Prediction"])
log    = get_logger(__name__)

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_VIDEO_TYPES = {"video/mp4", "video/avi", "video/quicktime", "video/webm"}
MAX_BYTES           = settings.MAX_UPLOAD_MB * 1024 * 1024

def _check_size(file: UploadFile):
    if file.size and file.size > MAX_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Max {settings.MAX_UPLOAD_MB}MB allowed."
        )

def _temp_path(ext: str) -> Path:
    uid = uuid.uuid4().hex
    return settings.UPLOADS_DIR / f"{uid}{ext}"

def _cleanup(path: Path):
    try:
        path.unlink(missing_ok=True)
    except Exception:
        pass

@router.post("/image", response_model=ImagePredictionResponse)
async def predict_image(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
):
    _check_size(file)
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported image type")

    ext      = Path(file.filename or "upload.jpg").suffix or ".jpg"
    tmp_path = _temp_path(ext)

    # Save upload
    async with aiofiles.open(tmp_path, "wb") as f:
        content = await file.read()
        await f.write(content)

    background_tasks.add_task(_cleanup, tmp_path)

    # Read image
    img_bgr = cv2.imread(str(tmp_path))
    if img_bgr is None:
        raise HTTPException(status_code=422, detail="Cannot decode image file")

    t0    = time.perf_counter()
    crops = detect_and_crop_faces(img_bgr)
    dt_ms = (time.perf_counter() - t0) * 1000

    if not crops:
        raise HTTPException(status_code=422, detail="No face detected in image")

    face_results = []
    for i, (crop_rgb, _score) in enumerate(crops):
        label, conf, r_prob, f_prob = predict_single(crop_rgb)
        lbl = PredictionLabel.FAKE if label == 1 else PredictionLabel.REAL
        face_results.append(FaceResult(
            face_index      = i,
            label           = lbl,
            confidence      = conf,
            real_probability= r_prob,
            fake_probability= f_prob,
        ))

    # Overall: majority vote on face results
    fake_count  = sum(1 for r in face_results if r.label == PredictionLabel.FAKE)
    overall_lbl = PredictionLabel.FAKE if fake_count >= len(face_results)/2 else PredictionLabel.REAL
    best        = max(face_results, key=lambda r: r.fake_probability)

    log.info(
        f"Image predict | file={file.filename} faces={len(crops)} "
        f"result={overall_lbl} time={dt_ms:.1f}ms"
    )

    return ImagePredictionResponse(
        filename         = file.filename or "upload",
        faces_detected   = len(crops),
        prediction       = overall_lbl,
        confidence       = best.confidence,
        real_probability = best.real_probability,
        fake_probability = best.fake_probability,
        faces            = face_results,
        inference_time_ms= dt_ms,
    )

@router.post("/video", response_model=VideoPredictionResponse)
async def predict_video(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
):
    _check_size(file)
    if file.content_type not in ALLOWED_VIDEO_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported video type")

    ext      = Path(file.filename or "upload.mp4").suffix or ".mp4"
    tmp_path = _temp_path(ext)

    async with aiofiles.open(tmp_path, "wb") as f:
        content = await file.read()
        await f.write(content)

    background_tasks.add_task(_cleanup, tmp_path)

    try:
        result = analyze_video(str(tmp_path), file.filename or "upload")
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    return result