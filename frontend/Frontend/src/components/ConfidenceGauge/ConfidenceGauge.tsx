import React from 'react';
import { motion } from 'framer-motion';
import styles from './ConfidenceGauge.module.css';
import { getVerdictColor, getConfidenceLabel } from '../../utils/confidenceUtils';
import type { Verdict } from '../../types/analysis';

interface ConfidenceGaugeProps {
  confidence: number; // 0–1
  verdict: Verdict;
  size?: number;
}

export const ConfidenceGauge: React.FC<ConfidenceGaugeProps> = ({
  confidence, verdict, size = 140,
}) => {
  const pct = Math.round(confidence * 100);
  const color = getVerdictColor(verdict);
  const r = 54;
  const circumference = 2 * Math.PI * r;
  const dashoffset = circumference * (1 - (pct / 100) * 0.75);

  return (
    <div className={styles.wrapper} style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className={styles.svg}>
        <circle className={styles.track} cx="60" cy="60" r={r}
          strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
          strokeDashoffset={circumference * 0.125}
          transform="rotate(135 60 60)"
        />
        <motion.circle
          className={styles.fill}
          cx="60" cy="60" r={r}
          stroke={color}
          strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
          initial={{ strokeDashoffset: circumference * 0.75 + circumference * 0.125 }}
          animate={{ strokeDashoffset: dashoffset + circumference * 0.125 }}
          transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
          transform="rotate(135 60 60)"
        />
      </svg>
      <div className={styles.label}>
        <span className={styles.pct} style={{ color }}>{pct}%</span>
        <span className={styles.sublabel}>{getConfidenceLabel(confidence)}</span>
      </div>
    </div>
  );
};