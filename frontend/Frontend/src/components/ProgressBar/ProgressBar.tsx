import React from 'react';
import { motion } from 'framer-motion';
import styles from './ProgressBar.module.css';

interface ProgressBarProps {
  value: number; // 0–100
  label?: string;
  showPercent?: boolean;
  color?: string;
  height?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value, label, showPercent = true, color = '#00F5FF', height = 6,
}) => (
  <div className={styles.wrapper}>
    {(label || showPercent) && (
      <div className={styles.meta}>
        {label && <span className={styles.label}>{label}</span>}
        {showPercent && <span className={styles.pct}>{Math.round(value)}%</span>}
      </div>
    )}
    <div className={styles.track} style={{ height }}>
      <motion.div
        className={styles.fill}
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      />
    </div>
  </div>
);