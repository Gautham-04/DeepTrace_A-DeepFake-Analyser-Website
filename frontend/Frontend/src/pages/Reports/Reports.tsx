import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Reports.module.css';
import { reportService } from '../../services/reportService';
import { copyToClipboard } from '../../utils/downloadUtils';
import { formatDateTime, formatRelativeTime } from '../../utils/formatDate';
import type { Report, ReportMeta } from '../../types/report';
import { PredictionBadge } from '../../components/PredictionBadge';
import { ReportViewer } from '../../components/ReportViewer';
import { PDFDownloadButton } from '../../components/PDFDownloadButton';
import { ConfidenceGauge } from '../../components/ConfidenceGauge';
import { EmptyState } from '../../components/EmptyState';

const Reports: React.FC = () => {
  const [reports, setReports] = useState<ReportMeta[]>([]);
  const [selected, setSelected] = useState<Report | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoadingList(true);
    reportService.list()
      .then((res) => setReports(res.reports))
      .catch(() => setError('Failed to load reports'))
      .finally(() => setLoadingList(false));
  }, []);

  const selectReport = useCallback(async (id: string) => {
    setLoadingDetail(true);
    setShareUrl(null);
    try {
      const report = await reportService.getById(id);
      setSelected(report);
    } catch {
      setError('Failed to load report');
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  const handleShare = useCallback(async () => {
    if (!selected) return;
    try {
      const res = await reportService.share(selected.id);
      setShareUrl(res.share_url);
    } catch {
      setError('Failed to generate share link');
    }
  }, [selected]);

  const handleCopy = useCallback(async () => {
    if (!shareUrl) return;
    const ok = await copyToClipboard(shareUrl);
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 2000); }
  }, [shareUrl]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.pageTitle}>Reports</h1>
          {selected && (
            <div className={styles.actions}>
              <button
                onClick={handleShare}
                style={{
                  padding: '8px 16px', borderRadius: 7, background: 'rgba(123,47,190,0.15)',
                  border: '1px solid rgba(123,47,190,0.35)', color: '#A855F7',
                  fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer',
                }}
              >
                Share
              </button>
              <PDFDownloadButton reportId={selected.id} fileName={selected.file_name} />
            </div>
          )}
        </div>
      </div>

      {loadingList ? (
        <div className={styles.loadingState}><div className={styles.spinner} /></div>
      ) : error && !selected ? (
        <div className={styles.errorState}>
          <span className={styles.errorIcon}>⚠</span>
          <p className={styles.errorText}>{error}</p>
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No reports yet"
          description="Analyze a file to generate your first forensics report."
        />
      ) : (
        <div className={styles.grid}>
          {/* Main split-view */}
          <div className={styles.main}>
            <div className={styles.splitView}>
              <div className={styles.listPanel}>
                <div className={styles.reportList}>
                  {reports.map((r) => (
                    <div
                      key={r.id}
                      className={`${styles.reportItem} ${selected?.id === r.id ? styles.active : ''}`}
                      onClick={() => selectReport(r.id)}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className={styles.reportItemName}>{r.file_name}</p>
                        <p className={styles.reportItemMeta}>{formatRelativeTime(r.created_at)}</p>
                      </div>
                      <span className={styles.reportItemBadge}>
                        <PredictionBadge verdict={r.verdict as 'authentic' | 'manipulated' | 'inconclusive'} size="sm" />
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.detailPanel}>
                <AnimatePresence mode="wait">
                  {loadingDetail ? (
                    <motion.div
                      key="loading"
                      className={styles.loadingState}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    >
                      <div className={styles.spinner} />
                    </motion.div>
                  ) : selected ? (
                    <motion.div
                      key={selected.id}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ReportViewer report={selected} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    >
                      <EmptyState
                        icon="📄"
                        title="Select a report"
                        description="Choose a report from the list to view the full analysis."
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          {selected && (
            <motion.div
              className={styles.sidebar}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35 }}
            >
              <div className={styles.sideCard}>
                <p className={styles.sideTitle}>Confidence</p>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <ConfidenceGauge
                    confidence={selected.analysis.confidence}
                    verdict={selected.analysis.verdict}
                    size={130}
                  />
                </div>
              </div>

              <div className={styles.sideCard}>
                <p className={styles.sideTitle}>Metadata</p>
                <div className={styles.metaList}>
                  {[
                    ['File',      selected.file_name],
                    ['Media',     selected.analysis.media_type],
                    ['Generated', formatDateTime(selected.created_at)],
                    ['Analysis',  selected.analysis_id.slice(0, 12) + '…'],
                  ].map(([k, v]) => (
                    <div key={k} className={styles.metaRow}>
                      <span className={styles.metaKey}>{k}</span>
                      <span className={styles.metaVal}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {shareUrl && (
                <div className={styles.sideCard}>
                  <p className={styles.sideTitle}>Share Link</p>
                  <input
                    readOnly
                    value={shareUrl}
                    className={styles.shareInput}
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                  />
                  <button className={styles.copyBtn} onClick={handleCopy}>
                    {copied ? '✓ Copied!' : 'Copy link'}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

export default Reports;