# services/inference.py — ONNX model inference service
# DEEPTRACE Backend
# ============================================================

import numpy as np
import time
from typing import Tuple
from app.core.model_loader import model_loader
from app.core.logger import get_logger

log = get_logger(__name__)

IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
IMAGENET_STD  = np.array([0.229, 0.224, 0.225], dtype=np.float32)

def preprocess(crop_rgb: np.ndarray) -> np.ndarray:
    """Normalize a 224×224 RGB crop to ImageNet stats and add batch dim."""
    x = crop_rgb.astype(np.float32) / 255.0
    x = (x - IMAGENET_MEAN) / IMAGENET_STD
    x = np.transpose(x, (2, 0, 1))          # HWC → CHW
    return np.expand_dims(x, axis=0)        # (1, 3, 224, 224)

def softmax(logits: np.ndarray) -> np.ndarray:
    exp_x = np.exp(logits - logits.max(axis=-1, keepdims=True))
    return exp_x / exp_x.sum(axis=-1, keepdims=True)

def predict_single(crop_rgb: np.ndarray) -> Tuple[int, float, float, float]:
    """
    Run inference on a single 224×224 RGB crop.

    Returns:
        (predicted_label, confidence, real_prob, fake_prob)
    """
    x     = preprocess(crop_rgb)
    t0    = time.perf_counter()
    outs  = model_loader.session.run(None, {"input": x})
    dt_ms = (time.perf_counter() - t0) * 1000

    logits = outs[0][0]    # (2,)
    probs  = softmax(logits)
    pred   = int(np.argmax(probs))
    conf   = float(probs[pred])
    return pred, conf, float(probs[0]), float(probs[1])

def predict_batch(crops_rgb: list) -> list:
    """
    Run inference on a batch of crops efficiently.

    Args:
        crops_rgb: list of (224×224×3) uint8 RGB arrays

    Returns:
        list of (label, confidence, real_prob, fake_prob) tuples
    """
    if not crops_rgb:
        return []

    batch = np.stack([preprocess(c)[0] for c in crops_rgb])   # (N,3,224,224)
    outs  = model_loader.session.run(None, {"input": batch})
    probs = softmax(outs[0])

    results = []
    for p in probs:
        pred = int(np.argmax(p))
        results.append((pred, float(p[pred]), float(p[0]), float(p[1])))
    return results