import React from 'react';
import styles from './FileCard.module.css';
import { formatBytes } from '../../utils/formatBytes';
import { isImageFile } from '../../utils/videoUtils';
import type { UploadedFile } from '../../types/upload';
import { ProgressBar } from '../ProgressBar';

interface FileCardProps {
  file: UploadedFile;
  onRemove?: (id: string) => void;
}

export const FileCard: React.FC<FileCardProps> = ({ file, onRemove }) => {
  const isImage = isImageFile(file.file);

  return (
    <div className={styles.card}>
      {file.preview && isImage ? (
        <img src={file.preview} alt={file.file.name} className={styles.thumb} />
      ) : (
        <div className={styles.icon}>{isImage ? '🖼' : '🎬'}</div>
      )}
      <div className={styles.info}>
        <p className={styles.name}>{file.file.name}</p>
        <p className={styles.size}>{formatBytes(file.file.size)}</p>
        {file.status === 'uploading' && (
          <ProgressBar value={file.progress.percentage} showPercent height={3} />
        )}
        {file.error && <p className={styles.error}>{file.error}</p>}
      </div>
      <div className={styles.statusBadge}>
        {file.status === 'done' && <span className={styles.done}>✓</span>}
        {file.status === 'error' && <span className={styles.errorBadge}>!</span>}
      </div>
      {onRemove && (
        <button className={styles.remove} onClick={() => onRemove(file.id)} aria-label="Remove">✕</button>
      )}
    </div>
  );
};