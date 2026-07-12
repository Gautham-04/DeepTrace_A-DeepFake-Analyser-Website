import React from 'react';
import styles from './PredictionBadge.module.css';
import type { Verdict } from '../../types/analysis';
import { getVerdictLabel, getVerdictColor } from '../../utils/confidenceUtils';

interface PredictionBadgeProps {
  verdict: Verdict;
  size?: 'sm' | 'md' | 'lg';
}

export const PredictionBadge: React.FC<PredictionBadgeProps> = ({ verdict, size = 'md' }) => {
  const color = getVerdictColor(verdict);
  return (
    <span
      className={`${styles.badge} ${styles[size]}`}
      style={{ color, borderColor: color, background: `${color}18` }}
    >
      <span className={styles.dot} style={{ background: color }} />
      {getVerdictLabel(verdict)}
    </span>
  );
};