import React from 'react';
import styles from './ReportViewer.module.css';
import type { Report } from '../../types/report';
import { PredictionBadge } from '../PredictionBadge';
import { ConfidenceGauge } from '../ConfidenceGauge';
import { DetectionSummary } from '../DetectionSummary';
import { formatDateTime } from '../../utils/formatDate';
import { formatBytes } from '../../utils/formatBytes';

interface ReportViewerProps {
  report: Report;
}

export const ReportViewer: React.FC<ReportViewerProps> = ({ report }) => {
  const { analysis } = report;

  return (
    <div className={styles.wrapper}>
      <section className={styles.section}>
        <div className={styles.titleRow}>
          <div>
            <h2 className={styles.fileName}>{report.file_name}</h2>
            <p className={styles.meta}>Generated {formatDateTime(report.created_at)}</p>
          </div>
          <PredictionBadge verdict={analysis.verdict} size="lg" />
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Confidence Analysis</h3>
        <div className={styles.gaugeRow}>
          <ConfidenceGauge confidence={analysis.confidence} verdict={analysis.verdict} size={160} />
          <div className={styles.summary}>
            <p className={styles.summaryText}>{report.summary}</p>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Model Predictions</h3>
        <DetectionSummary result={analysis} />
      </section>

      {report.recommendations.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Recommendations</h3>
          <ul className={styles.recList}>
            {report.recommendations.map((r, i) => (
              <li key={i} className={styles.recItem}>{r}</li>
            ))}
          </ul>
        </section>
      )}

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>File Details</h3>
        <div className={styles.detailGrid}>
          {[
            ['File name', report.file_name],
            ['Media type', analysis.media_type],
            ['Analysis ID', report.analysis_id],
            ['Report ID', report.id],
          ].map(([k, v]) => (
            <div key={k} className={styles.detailRow}>
              <span className={styles.detailKey}>{k}</span>
              <span className={styles.detailVal}>{v}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};