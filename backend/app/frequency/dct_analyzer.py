# backend/app/frequency/dct_analyzer.py

import numpy as np
import cv2
from scipy.fftpack import dct
from typing import Dict

class DCTAnalyzer:
    '''
    Discrete Cosine Transform analysis.
    DCT artifacts are especially relevant for JPEG-compressed deepfakes.
    '''

    def analyze(self, image: np.ndarray, block_size: int = 8) -> Dict:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY).astype(np.float32)
        h, w = gray.shape
        # Trim to block boundary
        h = (h // block_size) * block_size
        w = (w // block_size) * block_size
        gray = gray[:h, :w]

        dct_coeffs = []
        for i in range(0, h, block_size):
            for j in range(0, w, block_size):
                block = gray[i:i+block_size, j:j+block_size]
                d = dct(dct(block.T, norm='ortho').T, norm='ortho')
                dct_coeffs.append(d.flatten())

        dct_array = np.array(dct_coeffs)
        return {
            'dc_coefficient_mean': float(dct_array[:, 0].mean()),
            'ac_energy': float(dct_array[:, 1:].var()),
            'high_freq_dct': float(np.abs(dct_array[:, 32:]).mean()),
            'blocking_artifact_score': self._blocking_score(gray),
        }

    def _blocking_score(self, gray: np.ndarray) -> float:
        '''Higher score suggests JPEG blocking artifacts from re-compression.'''
        diff_h = np.abs(np.diff(gray[::8, :], axis=0)).mean()
        diff_v = np.abs(np.diff(gray[:, ::8], axis=1)).mean()
        diff_all = np.abs(np.diff(gray, axis=0)).mean()
        return float(diff_h / (diff_all + 1e-8))
