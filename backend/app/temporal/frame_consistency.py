# backend/app/temporal/frame_consistency.py

import numpy as np
import cv2
from typing import List, Dict
from skimage.metrics import structural_similarity as ssim

class FrameConsistencyChecker:
    '''
    Analyzes structural and color consistency across video frames.
    Deepfakes often show abrupt changes in lighting or color balance.
    '''

    def analyze(self, frames: List[np.ndarray]) -> Dict:
        if len(frames) < 2:
            return {}

        ssim_scores = []
        color_shifts = []
        brightness_changes = []

        for i in range(1, len(frames)):
            f1 = cv2.cvtColor(frames[i-1], cv2.COLOR_BGR2GRAY)
            f2 = cv2.cvtColor(frames[i], cv2.COLOR_BGR2GRAY)

            # SSIM between consecutive frames
            score = ssim(f1, f2, data_range=255)
            ssim_scores.append(score)

            # Mean color per channel
            c1 = frames[i-1].mean(axis=(0,1))
            c2 = frames[i].mean(axis=(0,1))
            color_shifts.append(np.abs(c1 - c2).mean())

            # Brightness
            b1 = f1.mean()
            b2 = f2.mean()
            brightness_changes.append(abs(b1 - b2))

        return {
            'mean_ssim': float(np.mean(ssim_scores)),
            'ssim_variance': float(np.var(ssim_scores)),
            'abrupt_cuts': int(sum(1 for s in ssim_scores if s < 0.5)),
            'mean_color_shift': float(np.mean(color_shifts)),
            'max_color_shift': float(np.max(color_shifts)),
            'brightness_consistency': float(1.0 / (1.0 + np.std(brightness_changes))),
            'temporal_consistency_score': float(np.mean(ssim_scores))
        }
