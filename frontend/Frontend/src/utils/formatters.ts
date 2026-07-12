import type { AnalysisResult } from '@/types/analysis';
import type { ConfidenceDisplay } from '@/types/settings';
import {
  confidenceToPercent,
  getVerdictLabel,
} from './confidenceUtils';

/* ─── Confidence display ─────────────────────────────────────── */
export function formatConfidence(
  score:   number,
  display: ConfidenceDisplay
): string {
  const pct   = confidenceToPercent(score);
  const raw   = score.toFixed(2);

  switch (display) {
    case 'percentage': return `${pct}%`;
    case 'score':      return raw;
    case 'both':       return `${pct}% · ${raw}`;
    default:           return `${pct}%`;
  }
}

/* ─── MIME type to short label ───────────────────────────────── */
const MIME_LABELS: Record<string, string> = {
  'image/jpeg':        'JPEG',
  'image/jpg':         'JPG',
  'image/png':         'PNG',
  'image/webp':        'WebP',
  'image/gif':         'GIF',
  'image/avif':        'AVIF',
  'image/svg+xml':     'SVG',
  'video/mp4':         'MP4',
  'video/webm':        'WebM',
  'video/avi':         'AVI',
  'video/mov':         'MOV',
  'video/quicktime':   'MOV',
  'video/x-matroska':  'MKV',
  'application/pdf':   'PDF',
};

export function formatFileType(mimeType: string): string {
  return MIME_LABELS[mimeType.toLowerCase()] ?? mimeType.split('/')[1]?.toUpperCase() ?? 'Unknown';
}

/* ─── Human verdict summary sentence ─────────────────────────── */
export function formatVerdictSummary(result: AnalysisResult): string {
  const verdictLabel = getVerdictLabel(result.verdict);
  const pct          = confidenceToPercent(result.confidence);
  const modelCount   = result.predictions.length;
  const mediaType    = result.media_type;
  const artifacts    = result.artifacts_detected.length;

  switch (result.verdict) {
    case 'authentic':
      return `This ${mediaType} appears ${verdictLabel.toLowerCase()} with ${pct}% confidence across ${modelCount} model${modelCount !== 1 ? 's' : ''}.`;

    case 'manipulated': {
      const artifactNote =
        artifacts > 0
          ? ` ${artifacts} artifact${artifacts !== 1 ? 's' : ''} detected.`
          : '';
      return `This ${mediaType} shows signs of manipulation (${pct}% confidence, ${modelCount} model${modelCount !== 1 ? 's' : ''}).${artifactNote}`;
    }

    case 'inconclusive':
      return `Results are inconclusive for this ${mediaType}. Confidence is ${pct}% — manual review is recommended.`;

    default:
      return `Analysis completed with ${pct}% confidence.`;
  }
}

/* ─── Truncate string ────────────────────────────────────────── */
export function truncate(
  str:       string,
  maxLen:    number,
  ellipsis:  string = '…'
): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - ellipsis.length) + ellipsis;
}

/* ─── Pluralize ──────────────────────────────────────────────── */
export function pluralize(
  count:    number,
  singular: string,
  plural?:  string
): string {
  const pluralForm = plural ?? `${singular}s`;
  return count === 1 ? singular : pluralForm;
}

/* ─── Format number with locale separators ───────────────────── */
export function formatNumber(
  value:    number,
  decimals: number = 0
): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/* ─── Format percentage from 0–1 ────────────────────────────── */
export function formatPercent(
  value:    number,
  decimals: number = 0
): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

/* ─── Capitalize first letter ────────────────────────────────── */
export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/* ─── Slugify string ─────────────────────────────────────────── */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/* ─── Format seconds as MM:SS or HH:MM:SS ───────────────────── */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/* ─── Mask sensitive string (e.g. API key) ───────────────────── */
export function maskString(
  str:         string,
  visibleEnd:  number = 4
): string {
  if (str.length <= visibleEnd) return '*'.repeat(str.length);
  const masked = '*'.repeat(str.length - visibleEnd);
  return masked + str.slice(-visibleEnd);
}