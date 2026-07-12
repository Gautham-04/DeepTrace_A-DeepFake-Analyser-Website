import React, { useState } from 'react';
import styles from './PDFDownloadButton.module.css';
import { downloadService } from '../../services/downloadService';

interface PDFDownloadButtonProps {
  reportId: string;
  fileName: string;
}

export const PDFDownloadButton: React.FC<PDFDownloadButtonProps> = ({ reportId, fileName }) => {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      await downloadService.downloadReport(reportId, fileName);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className={styles.btn}
      onClick={handleDownload}
      disabled={loading}
      aria-label="Download PDF report"
    >
      {loading ? (
        <span className={styles.spinner} />
      ) : (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 1v9M4 6l4 4 4-4M2 13h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {loading ? 'Preparing…' : 'Download PDF'}
    </button>
  );
};