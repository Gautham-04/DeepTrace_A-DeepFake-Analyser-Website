# services/video_pipeline.py — Frame extraction & aggregation
# DEEPTRACE Backend
# ============================================================

import cv2
import numpy as np
import tempfile
import os
import time
from pathlib import Path
from typing import Generator
from app.settings import settings
from app.services.face_detection import detect_and_crop_faces
from app.services.inference import predict_batch
from app.schemas.prediction import (
    VideoPredictionResponse, FrameResult, PredictionLabel
)
from app.core.logger import get_logger

log = get_logger(__name__)

def _frame_generator(
    video_path: str,
    interval: int,
    max_frames: int,
) -> Generator[tuple, None, None]:
    """Yield (frame_number, timestamp_ms, bgr_array) at given interval."""
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError(f"Cannot open video: {video_path}")

    fps     = cap.get(cv2.CAP_PROP_FPS) or 25.0
    f_idx   = 0
    yielded = 0

    try:
        while yielded < max_frames:
            ret, frame = cap.read()
            if not ret:
                break
            if f_idx % interval == 0:
                ts_ms = (f_idx / fps) * 1000.0
                yield f_idx, ts_ms, frame
                yielded += 1
            f_idx += 1
    finally:
        cap.release()

def analyze_video(video_path: str, filename: str) -> VideoPredictionResponse:
    """
    Full video deepfake analysis pipeline:
    Extract frames → detect faces → batch inference → aggregate.
    """
    t_start      = time.perf_counter()
    frame_results = []
    batch_crops  = []
    batch_meta   = []

    BATCH_SIZE = 16

    def flush_batch():
        if not batch_crops:
            return
        preds = predict_batch(batch_crops)
        for (f_num, ts_ms), (label, conf, r_prob, f_prob) in zip(batch_meta, preds):
            pred_label = PredictionLabel.FAKE if label == 1 else PredictionLabel.REAL
            frame_results.append(FrameResult(
                frame_number    = f_num,
                timestamp_ms    = ts_ms,
                label           = pred_label,
                confidence      = conf,
                fake_probability= f_prob,
            ))
        batch_crops.clear()
        batch_meta.clear()

    for f_num, ts_ms, frame_bgr in _frame_generator(
        video_path,
        interval  = settings.FRAME_SAMPLE_INTERVAL,
        max_frames= settings.MAX_VIDEO_FRAMES,
    ):
        crops = detect_and_crop_faces(frame_bgr)
        if not crops:
            continue

        # Use only the largest face per frame
        crop_rgb, _ = crops[0]
        batch_crops.append(crop_rgb)
        batch_meta.append((f_num, ts_ms))

        if len(batch_crops) >= BATCH_SIZE:
            flush_batch()

    flush_batch()

    dt_ms      = (time.perf_counter() - t_start) * 1000
    total      = len(frame_results)
    fake_count = sum(1 for r in frame_results if r.label == PredictionLabel.FAKE)
    real_count = total - fake_count
    ratio      = fake_count / total if total > 0 else 0.0
    overall    = PredictionLabel.FAKE if ratio >= 0.5 else PredictionLabel.REAL
    conf       = abs(ratio - 0.5) * 2.0  # distance from 0.5, scaled to [0,1]

    log.info(
        f"Video analysis complete | frames={total} fake={fake_count} "
        f"ratio={ratio:.2f} time={dt_ms:.0f}ms"
    )

    return VideoPredictionResponse(
        filename             = filename,
        total_frames_analyzed= total,
        fake_frame_count     = fake_count,
        real_frame_count     = real_count,
        overall_prediction   = overall,
        overall_confidence   = conf,
        fake_frame_ratio     = ratio,
        frames               = frame_results,
        inference_time_ms    = dt_ms,
    )