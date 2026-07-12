# backend/app/temporal/optical_flow.py

import cv2
import numpy as np
from typing import List, Dict

class OpticalFlowAnalyzer:
    '''
    Farneback dense optical flow analysis.
    Detects unnatural motion between frames.
    '''

    def analyze_sequence(self, frames: List[np.ndarray]) -> Dict:
        '''
        Analyze motion patterns across frame sequence.
        Genuine videos have smooth, biomechanically plausible motion.
        '''
        if len(frames) < 2:
            return {'error': 'Need at least 2 frames'}

        flow_magnitudes = []
        flow_angles = []
        consistency_scores = []

        prev_gray = cv2.cvtColor(frames[0], cv2.COLOR_BGR2GRAY)

        for i in range(1, len(frames)):
            curr_gray = cv2.cvtColor(frames[i], cv2.COLOR_BGR2GRAY)

            # Farneback dense optical flow
            flow = cv2.calcOpticalFlowFarneback(
                prev_gray, curr_gray,
                None,
                pyr_scale=0.5,
                levels=3,
                winsize=15,
                iterations=3,
                poly_n=5,
                poly_sigma=1.2,
                flags=0
            )

            magnitude, angle = cv2.cartToPolar(flow[..., 0], flow[..., 1])
            flow_magnitudes.append(float(magnitude.mean()))
            flow_angles.append(float(angle.mean()))

            if len(flow_magnitudes) > 1:
                consistency = 1.0 - abs(
                    flow_magnitudes[-1] - flow_magnitudes[-2]
                ) / (flow_magnitudes[-2] + 1e-8)
                consistency_scores.append(consistency)

            prev_gray = curr_gray

        return {
            'mean_motion_magnitude': float(np.mean(flow_magnitudes)),
            'motion_variance': float(np.var(flow_magnitudes)),
            'motion_consistency': float(np.mean(consistency_scores)) if consistency_scores else 0.0,
            'motion_jitter_score': float(np.std(np.diff(flow_magnitudes))),
            'temporal_coherence_score': self._temporal_coherence(flow_magnitudes)
        }

    def _temporal_coherence(self, magnitudes: List[float]) -> float:
        '''Low score = jittery/unnatural motion (typical of deepfakes)'''
        if len(magnitudes) < 3:
            return 1.0
        second_deriv = np.diff(magnitudes, n=2)
        return float(1.0 / (1.0 + np.std(second_deriv)))
