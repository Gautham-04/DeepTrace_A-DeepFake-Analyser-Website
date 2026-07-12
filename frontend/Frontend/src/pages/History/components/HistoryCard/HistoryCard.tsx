import { motion } from 'framer-motion';
import styles from './HistoryCard.module.css';
import { Badge } from '@/components/ui/Badge';
import type { HistoryEntry } from '@/types/history';
import type { BadgeVariant } from '@/components/ui/Badge';
import {
  getVerdictColor,
  confidenceToPercent,
} from '@/utils/confidenceUtils';
import { formatRelativeTime, formatDateTime } from '@/utils/formatDate';
import { formatBytes } from '@/utils/formatBytes';

interface HistoryCardProps {
  entry: HistoryEntry;
  index: number;
  onView: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
}

export function HistoryCard({ entry, index, onView, onDelete }: HistoryCardProps) {
  const color = getVerdictColor(entry.verdict);
  const pct = confidenceToPercent(entry.confidence);

  return (
    <motion.div
      className={styles.card}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ delay: index * 0.04, duration: 0.28 }}
      layout
    >
      {/* Accent stripe */}
      <div className={styles.stripe} style={{ background: color }} />

      {/* Thumbnail */}
      <div className={styles.thumb}>
        {entry.thumbnail_url ? (
          <img
            src={entry.thumbnail_url}
            alt={entry.file_name}
            className={styles.thumbImg}
          />
        ) : (
          <div className={styles.thumbFallback}>
            {entry.media_type === 'video' ? '🎬' : '🖼'}
          </div>
        )}
      </div>

      {/* Main info */}
      <div className={styles.info}>
        <div className={styles.topRow}>
          <p className={styles.filename}>{entry.file_name}</p>
          <Badge variant={entry.verdict as BadgeVariant} size="sm" dot>
            {entry.verdict}
          </Badge>
        </div>

        <div className={styles.metaRow}>
          <span className={styles.meta}>
            {formatBytes(entry.file_size)}
          </span>
          <span className={styles.metaDot} aria-hidden="true" />
          <span className={styles.meta} style={{ textTransform: 'capitalize' }}>
            {entry.media_type}
          </span>
          <span className={styles.metaDot} aria-hidden="true" />
          <span className={styles.meta} title={formatDateTime(entry.created_at)}>
            {formatRelativeTime(entry.created_at)}
          </span>
        </div>

        {/* Confidence bar */}
        <div className={styles.confRow}>
          <div className={styles.confTrack}>
            <motion.div
              className={styles.confFill}
              style={{ background: color }}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ delay: index * 0.04 + 0.2, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            />
          </div>
          <span className={styles.confPct} style={{ color }}>
            {pct}%
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <button
          className={styles.viewBtn}
          onClick={() => onView(entry)}
          aria-label={`View analysis for ${entry.file_name}`}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.3" fill="none" />
            <circle cx="7" cy="7" r="2" fill="currentColor" />
          </svg>
          View
        </button>
        <button
          className={styles.deleteBtn}
          onClick={() => onDelete(entry.id)}
          aria-label={`Delete ${entry.file_name}`}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path
              d="M2 3h9M5 3V2h3v1M4 3v7a1 1 0 001 1h3a1 1 0 001-1V3"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}