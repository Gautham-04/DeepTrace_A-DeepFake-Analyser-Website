import type { Report } from '../types/report';
import { formatDateTime } from './formatDate';
import { getVerdictLabel, confidenceToPercent } from './confidenceUtils';

export const buildReportTitle = (report: Report): string =>
  `DeepTrace Report — ${report.file_name} — ${formatDateTime(report.created_at)}`;

export const buildShareMessage = (report: Report): string => {
  const verdict = getVerdictLabel(report.analysis.verdict);
  const confidence = confidenceToPercent(report.confidence);
  return `DeepTrace Analysis: "${report.file_name}" — Verdict: ${verdict} (${confidence}% confidence). View full report: ${report.share_url ?? ''}`;
};

export const extractKeyFindings = (report: Report): string[] => {
  const findings: string[] = [];
  const { analysis } = report;

  findings.push(`Media type: ${analysis.media_type}`);
  findings.push(`Verdict: ${getVerdictLabel(analysis.verdict)} with ${confidenceToPercent(analysis.confidence)}% confidence`);

  if (analysis.artifacts_detected.length > 0) {
    findings.push(`Detected artifacts: ${analysis.artifacts_detected.join(', ')}`);
  }

  if (analysis.predictions.length > 0) {
    const topModel = analysis.predictions.reduce((a, b) =>
      a.confidence > b.confidence ? a : b
    );
    findings.push(`Primary model: ${topModel.model_name}`);
  }

  findings.push(`Processing time: ${analysis.processing_time_ms}ms`);
  return findings;
};