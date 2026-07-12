import React from 'react';
import styles from './DetectionSummary.module.css';
import type { AnalysisResult } from '../../types/analysis';
import { ProgressBar } from '../ProgressBar';
import { confidenceToPercent, getVerdictColor } from '../../utils/confidenceUtils';

interface DetectionSummaryProps {
  result: AnalysisResult;
}

export const DetectionSummary: React.FC<DetectionSummaryProps> = ({ result }) => (
  <div className={styles.wrapper}>
    <h3 className={styles.heading}>Model Predictions</h3>
    <div className={styles.list}>
      {result.predictions.map((p) => (
        <div key={p.model_name} className={styles.item}>
          <div className={styles.modelRow}>
            <span className={styles.model}>{p.model_name}</span>
            <span className={styles.verdict} style={{ color: getVerdictColor(p.verdict) }}>
              {p.verdict}
            </span>
          </div>
          <ProgressBar
            value={confidenceToPercent(p.confidence)}
            showPercent
            color={getVerdictColor(p.verdict)}
            height={4}
          />
        </div>
      ))}
    </div>
    {result.artifacts_detected.length > 0 && (
      <div className={styles.artifacts}>
        <p className={styles.artifactTitle}>Detected artifacts</p>
        <div className={styles.tags}>
          {result.artifacts_detected.map((a) => (
            <span key={a} className={styles.tag}>{a}</span>
          ))}
        </div>
      </div>
    )}
  </div>
);