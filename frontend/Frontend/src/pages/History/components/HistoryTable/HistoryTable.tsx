import { motion, AnimatePresence } from 'framer-motion';
import styles from './HistoryTable.module.css';
import { Badge } from '@/components/ui/Badge';
import type { HistoryEntry } from '@/types/history';
import type { BadgeVariant } from '@/components/ui/Badge';
import {
  getVerdictColor,
  confidenceToPercent,
} from '@/utils/confidenceUtils';
import { formatRelativeTime, formatDateTime } from '@/utils/formatDate';
import { formatBytes } from '@/utils/formatBytes';

interface HistoryTableProps {
  entries: HistoryEntry[];
  onView: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
}

export function HistoryTable({ entries, onView, onDelete }: HistoryTableProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.head}>
        <span className={styles.col}>File</span>
        <span className={styles.col}>Type</span>
        <span className={styles.col}>Verdict</span>
        <span className={styles.col}>Confidence</span>
        <span className={styles.col}>Size</span>
        <span className={styles.col}>Date</span>
        <span className={styles.col} />
      </div>

      <AnimatePresence initial={false}>
        {entries.map((entry, i) => {
          const color = getVerdictColor(entry.verdict);
          const pct = confidenceToPercent(entry.confidence);

          return (
            <motion.div
              key={entry.id}
              className={styles.row}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ delay: i * 0.03, duration: 0.22 }}
              layout
            >
              {/* File */}
              <div className={styles.fileCell}>
                <div className={styles.fileIcon}>
                  {entry.thumbnail_url ? (
                    <img
                      src={entry.thumbnail_url}
                      alt=""
                      className={styles.thumbImg}
                    />
                  ) : (
                    <span>{entry.media_type === 'video' ? '🎬' : '🖼'}</span>
                  )}
                </div>
                <span className={styles.fileName}>{entry.file_name}</span>
              </div>

              {/* Type */}
              <span className={styles.typeCell}>{entry.media_type}</span>

              {/* Verdict */}
              <div className={styles.verdictCell}>
                <Badge variant={entry.verdict as BadgeVariant} size="sm" dot>
                  {entry.verdict}
                </Badge>
              </div>

              {/* Confidence */}
              <div className={styles.confCell}>
                <div className={styles.confTrack}>
                  <div
                    className={styles.confFill}
                    style={{
                      width: `${pct}%`,
                      background: color,
                    }}
                  />
                </div>
                <span className={styles.confPct} style={{ color }}>
                  {pct}%
                </span>
              </div>

              {/* Size */}
              <span className={styles.sizeCell}>
                {formatBytes(entry.file_size)}
              </span>

              {/* Date */}
              <span
                className={styles.dateCell}
                title={formatDateTime(entry.created_at)}
              >
                {formatRelativeTime(entry.created_at)}
              </span>

              {/* Actions */}
              <div className={styles.actionCell}>
                <button
                  className={styles.viewBtn}
                  onClick={() => onView(entry)}
                  aria-label={`View ${entry.file_name}`}
                >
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
        })}
      </AnimatePresence>
    </div>
  );
}