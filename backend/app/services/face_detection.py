# services/face_detection.py — YuNet face detection service
# DEEPTRACE Backend
# ============================================================

import cv2
import numpy as np
from typing import List, Tuple
from app.settings import settings
from app.core.model_loader import model_loader
from app.core.logger import get_logger

log = get_logger(__name__)

def detect_and_crop_faces(
    img_bgr: np.ndarray,
) -> List[Tuple[np.ndarray, float]]:
    """
    Detect faces using YuNet and return padded 224×224 crops.

    Args:
        img_bgr: BGR image array

    Returns:
        List of (crop_rgb, confidence_score) tuples, largest face first
    """
    h, w    = img_bgr.shape[:2]
    det     = model_loader.detector
    det.setInputSize((w, h))

    _, faces = det.detect(img_bgr)
    if faces is None or len(faces) == 0:
        log.debug("No faces detected")
        return []

    crops = []
    for face in faces:
        x, y, fw, fh, score = (
            int(face[0]), int(face[1]),
            int(face[2]), int(face[3]),
            float(face[14]),
        )
        pad_x = int(fw * settings.FACE_PADDING)
        pad_y = int(fh * settings.FACE_PADDING)
        x1    = max(0, x - pad_x)
        y1    = max(0, y - pad_y)
        x2    = min(w, x + fw + pad_x)
        y2    = min(h, y + fh + pad_y)

        crop_bgr = img_bgr[y1:y2, x1:x2]
        if crop_bgr.size == 0:
            continue

        crop_rgb = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2RGB)
        crop_rgb = cv2.resize(
            crop_rgb,
            (settings.CROP_SIZE, settings.CROP_SIZE),
            interpolation=cv2.INTER_AREA,
        )
        crops.append((crop_rgb, score))

    # Sort by bbox area (largest face first)
    crops.sort(key=lambda c: c[1], reverse=True)
    return crops