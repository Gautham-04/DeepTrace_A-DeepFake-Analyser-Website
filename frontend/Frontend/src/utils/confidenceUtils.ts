import type { Verdict } from '../types/analysis';

export const confidenceToPercent = (score: number): number =>
  Math.round(score * 100);

export const getConfidenceLabel = (score: number): string => {
  const pct = confidenceToPercent(score);
  if (pct >= 90) return 'Very High';
  if (pct >= 70) return 'High';
  if (pct >= 50) return 'Moderate';
  if (pct >= 30) return 'Low';
  return 'Very Low';
};

export const getVerdictColor = (verdict: Verdict): string => {
  switch (verdict) {
    case 'authentic': return '#00E676';
    case 'manipulated': return '#FF1744';
    case 'inconclusive': return '#FFB300';
  }
};

export const getVerdictLabel = (verdict: Verdict): string => {
  switch (verdict) {
    case 'authentic': return 'Authentic';
    case 'manipulated': return 'Manipulated';
    case 'inconclusive': return 'Inconclusive';
  }
};

export const confidenceRisk = (score: number): 'low' | 'medium' | 'high' | 'critical' => {
  const pct = confidenceToPercent(score);
  if (pct >= 85) return 'critical';
  if (pct >= 65) return 'high';
  if (pct >= 40) return 'medium';
  return 'low';
};