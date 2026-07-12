# backend/app/preprocessing/face_detector.py

import numpy as np
import cv2
from typing import List, Optional, Tuple
from facenet_pytorch import MTCNN
from PIL import Image
from loguru import logger
import torch

class FaceDetector:
    '''
    Multi-scale face detection using MTCNN.
    Falls back to Haar cascades if MTCNN fails.
    '''

    def __init__(self, device='cuda' if torch.cuda.is_available() else 'cpu'):
        self.device = device
        self.mtcnn = MTCNN(
            image_size=224,
            margin=20,
            min_face_size=40,
            thresholds=[0.6, 0.7, 0.7],
            factor=0.709,
            post_process=True,
            keep_all=True,  # Detect all faces in image
            device=device
        )
        # Fallback: OpenCV Haar cascade
        self.cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )

    def detect_faces(
        self,
        image: np.ndarray,
        target_size: Tuple[int,int] = (224, 224)
    ) -> List[np.ndarray]:
        '''
        Detect and crop all faces in an image.
        Returns list of cropped face arrays.
        '''
        pil_image = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))

        try:
            boxes, probs = self.mtcnn.detect(pil_image)
            if boxes is None:
                return self._haar_fallback(image, target_size)

            faces = []
            for box, prob in zip(boxes, probs):
                if prob < 0.9:  # Confidence threshold
                    continue
                x1, y1, x2, y2 = [int(c) for c in box]
                # Add margin
                margin = 10
                x1 = max(0, x1 - margin)
                y1 = max(0, y1 - margin)
                x2 = min(image.shape[1], x2 + margin)
                y2 = min(image.shape[0], y2 + margin)
                face = image[y1:y2, x1:x2]
                face = cv2.resize(face, target_size)
                faces.append(face)
            return faces

        except Exception as e:
            logger.warning(f'MTCNN failed: {e}. Using Haar fallback.')
            return self._haar_fallback(image, target_size)

    def _haar_fallback(self, image, target_size):
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        faces_rect = self.cascade.detectMultiScale(gray, 1.1, 5)
        faces = []
        for (x, y, w, h) in faces_rect:
            face = image[y:y+h, x:x+w]
            face = cv2.resize(face, target_size)
            faces.append(face)
        return faces
