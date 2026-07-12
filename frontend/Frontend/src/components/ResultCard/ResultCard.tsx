import React from 'react';
import { motion } from 'framer-motion';
import styles from './ResultCard.module.css';
import { PredictionBadge } from '../PredictionBadge';
import { ConfidenceGauge } from '../ConfidenceGauge';
import type { AnalysisResult } from '../../types/analysis';
import { formatDateTime, formatDuration } from '../../utils/formatDate';
import { formatBytes } from '../../utils/formatBytes';

interface ResultCardProps {
  result: AnalysisResult;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result }) => (
  <motion.div
    className={styles.card}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
  >
    <div className={styles.header}>
      <div>
        <p className={styles.filename}>{result.file_name}</p>
        <p className={styles.meta}>{formatDateTime(result.created_at)} · {formatDuration(result.processing_time_ms)}</p>
      </div>
      <PredictionBadge verdict={result.verdict} size="lg" />
    </div>

    <div className={styles.body}>
      <ConfidenceGauge confidence={result.confidence} verdict={result.verdict} size={160} />
      <div className={styles.details}>
        <div className={styles.row}>
          <span className={styles.key}>Media type</span>
          <span className={styles.val}>{result.media_type}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.key}>Models run</span>
          <span className={styles.val}>{result.predictions.length}</span>
        </div>
        {result.artifacts_detected.length > 0 && (
          <div className={styles.row}>
            <span className={styles.key}>Artifacts</span>
            <span className={styles.val}>{result.artifacts_detected.join(', ')}</span>
          </div>
        )}
      </div>
    </div>
  </motion.div>
);