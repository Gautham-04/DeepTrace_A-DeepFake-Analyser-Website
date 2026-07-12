import torch
import torch.nn as nn
import numpy as np
from typing import Dict, List, Optional
from dataclasses import dataclass
@dataclass
class ModelPrediction:
    model_name: str
    fake_probability: float
    real_probability: float
    confidence: float
    features: Optional[np.ndarray] = None
class EnsembleFusion:
    '''
    Multi-model prediction fusion with weighted averaging
    and optional learned meta-classifier.
    '''
    # Model weights based on validation performance
    DEFAULT_WEIGHTS = {
        'efficientnet': 0.35,
        'xceptionnet': 0.30,
        'swin_transformer': 0.25,
        'cnn_lstm': 0.10,  # Less weight for image-only (no temporal)
    }
    def fuse(
        self,
        predictions: List[ModelPrediction],
        strategy: str = 'weighted_avg'
    ) -> Dict:
        '''
        Fuse predictions from multiple models.
        Strategies:
        - weighted_avg: Weighted average (recommended for production)
        - majority_vote: Democratic voting
        - max_confidence: Trust the most confident model
        '''
        if strategy == 'weighted_avg':
            return self._weighted_average(predictions)
        elif strategy == 'majority_vote':
            return self._majority_vote(predictions)
        elif strategy == 'max_confidence':
            return self._max_confidence(predictions)
        else:
            raise ValueError(f'Unknown strategy: {strategy}')
    def _weighted_average(self, predictions: List[ModelPrediction]) -> Dict:
        total_weight = 0
        weighted_fake_prob = 0
        model_breakdown = []
        for pred in predictions:
            w = self.DEFAULT_WEIGHTS.get(pred.model_name, 0.25)
            weighted_fake_prob += pred.fake_probability * w
            total_weight += w
            model_breakdown.append({
                'model': pred.model_name,
                'fake_probability': round(pred.fake_probability, 4),
                'weight': w
            })
        final_fake_prob = weighted_fake_prob / (total_weight + 1e-8)
        confidence = self._compute_confidence(predictions, final_fake_prob)
        return {
            'verdict': 'FAKE' if final_fake_prob >= 0.5 else 'REAL',
            'fake_probability': round(final_fake_prob, 4),
            'real_probability': round(1 - final_fake_prob, 4),
            'confidence_score': round(confidence, 4),
            'confidence_level': self._confidence_level(confidence),
            'model_breakdown': model_breakdown,
            'fusion_strategy': 'weighted_average'
        }
    def _compute_confidence(self, predictions, final_prob) -> float:
        '''Confidence = agreement between models, weighted by distance from 0.5'''
        agreement = np.std([p.fake_probability for p in predictions])
        margin = abs(final_prob - 0.5) * 2
        return float(margin * (1 - agreement))
    def _confidence_level(self, score: float) -> str:
        if score >= 0.85:
            return 'VERY HIGH'
        elif score >= 0.70:
            return 'HIGH'
        elif score >= 0.50:
            return 'MEDIUM'
        else:
            return 'LOW'
    def _majority_vote(self, predictions):
        votes_fake = sum(1 for p in predictions if p.fake_probability >= 0.5)
        is_fake = votes_fake > len(predictions) / 2
        avg_prob = np.mean([p.fake_probability for p in predictions])
        return {
            'verdict': 'FAKE' if is_fake else 'REAL',
            'fake_probability': round(avg_prob, 4),
            'fusion_strategy': 'majority_vote'
        }
