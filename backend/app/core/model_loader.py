# ============================================================
# model_loader.py — Singleton model loader (ONNX + YuNet)
# DEEPTRACE Backend
# ============================================================

import onnxruntime as ort
import cv2
import numpy as np
from pathlib import Path
from app.settings import settings
from app.core.logger import get_logger

log = get_logger(__name__)

class ModelLoader:
    _instance           = None
    _ort_session        = None
    _yunet_detector     = None
    _initialized        = False

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def initialize(self):
        if self._initialized:
            return
        self._load_onnx()
        self._load_yunet()
        self._initialized = True
        log.info("ModelLoader initialized successfully")

    def _load_onnx(self):
        onnx_path = settings.MODELS_DIR / settings.ONNX_MODEL
        if not onnx_path.exists():
            raise FileNotFoundError(f"ONNX model not found: {onnx_path}")

        providers = (
            ["CUDAExecutionProvider", "CPUExecutionProvider"]
            if ort.get_device() == "GPU"
            else ["CPUExecutionProvider"]
        )
        opts = ort.SessionOptions()
        opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        opts.intra_op_num_threads      = 4

        self._ort_session = ort.InferenceSession(
            str(onnx_path), sess_options=opts, providers=providers
        )
        log.info(f"ONNX model loaded: {onnx_path.name}  providers={providers[:1]}")

    def _load_yunet(self):
        yunet_path = settings.MODELS_DIR / settings.YUNET_MODEL
        if not yunet_path.exists():
            raise FileNotFoundError(f"YuNet model not found: {yunet_path}")

        self._yunet_detector = cv2.FaceDetectorYN.create(
            model           = str(yunet_path),
            config          = "",
            input_size      = (320, 320),
            score_threshold = settings.CONFIDENCE_THRESHOLD,
            nms_threshold   = 0.3,
            top_k           = 5000,
        )
        log.info(f"YuNet detector loaded: {yunet_path.name}")

    @property
    def session(self) -> ort.InferenceSession:
        if not self._initialized:
            self.initialize()
        return self._ort_session

    @property
    def detector(self) -> cv2.FaceDetectorYN:
        if not self._initialized:
            self.initialize()
        return self._yunet_detector

model_loader = ModelLoader()