import React from 'react';
import styles from './DownloadButton.module.css';
import { downloadFromUrl } from '../../utils/downloadUtils';

interface DownloadButtonProps {
  url: string;
  filename: string;
  label?: string;
  variant?: 'primary' | 'ghost';
}

export const DownloadButton: React.FC<DownloadButtonProps> = ({
  url, filename, label = 'Download', variant = 'ghost',
}) => (
  <button
    className={`${styles.btn} ${styles[variant]}`}
    onClick={() => downloadFromUrl(url, filename)}
  >
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M7 1v8M3 6l4 4 4-4M1 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {label}
  </button>
);