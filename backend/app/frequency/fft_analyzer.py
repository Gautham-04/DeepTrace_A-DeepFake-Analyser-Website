# backend/app/frequency/fft_analyzer.py

import numpy as np
import cv2
from scipy import fftpack
from typing import Dict, Tuple

class FFTAnalyzer:
    '''
    Frequency-domain analysis using Fast Fourier Transform.
    Detects GAN fingerprints and unnatural spectral distributions.
    '''

    def analyze(self, image: np.ndarray) -> Dict:
        '''
        Full frequency analysis pipeline.
        Returns dict of spectral features.
        '''
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY).astype(np.float32)

        # 2D FFT
        fft = np.fft.fft2(gray)
        fft_shifted = np.fft.fftshift(fft)  # Center low frequencies
        magnitude_spectrum = np.log1p(np.abs(fft_shifted))

        features = {
            'spectral_energy': self._spectral_energy(magnitude_spectrum),
            'high_freq_ratio': self._high_freq_ratio(magnitude_spectrum),
            'azimuthal_avg': self._azimuthal_average(magnitude_spectrum).tolist(),
            'phase_coherence': self._phase_coherence(fft_shifted),
            'power_law_exponent': self._estimate_power_law(magnitude_spectrum),
        }

        return features

    def _spectral_energy(self, magnitude: np.ndarray) -> float:
        return float(np.mean(magnitude ** 2))

    def _high_freq_ratio(self, magnitude: np.ndarray) -> float:
        h, w = magnitude.shape
        center = (h // 2, w // 2)
        radius_full = min(center)
        radius_low = radius_full // 3
        y, x = np.ogrid[:h, :w]
        dist = np.sqrt((x - center[1])**2 + (y - center[0])**2)
        low_freq_energy = magnitude[dist <= radius_low].sum()
        total_energy = magnitude.sum()
        return float(1.0 - (low_freq_energy / (total_energy + 1e-8)))

    def _azimuthal_average(self, magnitude: np.ndarray) -> np.ndarray:
        h, w = magnitude.shape
        cy, cx = h // 2, w // 2
        max_r = min(cy, cx)
        radial_avg = np.zeros(max_r)
        for r in range(max_r):
            mask = self._ring_mask(h, w, cy, cx, r, r + 1)
            vals = magnitude[mask]
            radial_avg[r] = vals.mean() if vals.size > 0 else 0
        return radial_avg

    def _ring_mask(self, h, w, cy, cx, r1, r2):
        y, x = np.ogrid[:h, :w]
        dist = np.sqrt((x - cx)**2 + (y - cy)**2)
        return (dist >= r1) & (dist < r2)

    def _phase_coherence(self, fft_shifted: np.ndarray) -> float:
        phase = np.angle(fft_shifted)
        phase_diff = np.diff(phase, axis=1)
        return float(np.std(phase_diff))

    def _estimate_power_law(self, magnitude: np.ndarray) -> float:
        '''Estimate power-law exponent (real images: ~2.0, GANs: different)'''
        avg = self._azimuthal_average(magnitude)
        r = np.arange(1, len(avg) + 1)
        log_r = np.log(r + 1e-8)
        log_avg = np.log(avg + 1e-8)
        # Linear fit in log-log space
        coeffs = np.polyfit(log_r, log_avg, 1)
        return float(coeffs[0])  # Slope = power law exponent
