import styles from './MetadataTable.module.css';
import type { AnalysisResult } from '@/types/analysis';
import { formatDateTime, formatDuration } from '@/utils/formatDate';
import { formatBytes } from '@/utils/formatBytes';
import { confidenceToPercent } from '@/utils/confidenceUtils';

interface MetadataTableProps {
  result: AnalysisResult;
  fileSize?: number;
}

export function MetadataTable({ result, fileSize }: MetadataTableProps) {
  const rows: [string, string][] = [
    ['Analysis ID',     result.id],
    ['File name',       result.file_name],
    ['Media type',      result.media_type],
    ['Analyzed at',     formatDateTime(result.created_at)],
    ['Processing time', formatDuration(result.processing_time_ms)],
    ['Confidence',      `${confidenceToPercent(result.confidence)}%`],
    ['Models run',      String(result.predictions.length)],
    ['Regions flagged', String(result.bounding_boxes.length)],
    ...(fileSize ? [['File size', formatBytes(fileSize)] as [string, string]] : []),
  ];

  return (
    <div className={styles.table}>
      {rows.map(([key, val]) => (
        <div key={key} className={styles.row}>
          <span className={styles.key}>{key}</span>
          <span className={styles.val}>{val}</span>
        </div>
      ))}
    </div>
  );
}