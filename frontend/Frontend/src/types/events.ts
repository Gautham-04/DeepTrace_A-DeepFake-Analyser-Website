import type { Verdict }      from './analysis';
import type { ThemeMode }    from './settings';
import type { UploadProgress } from './upload';
import type { AccentColor }  from '@/theme/cssVariables';

/* ─── Event names ────────────────────────────────────────────── */
export const EVENT_NAMES = {
  ANALYSIS_COMPLETE: 'deeptrace:analysis_complete',
  UPLOAD_PROGRESS:   'deeptrace:upload_progress',
  THEME_CHANGE:      'deeptrace:theme_change',
  TOAST:             'deeptrace:toast',
  MODAL_OPEN:        'deeptrace:modal_open',
  MODAL_CLOSE:       'deeptrace:modal_close',
} as const;

export type EventName = (typeof EVENT_NAMES)[keyof typeof EVENT_NAMES];

/* ─── Event detail shapes ────────────────────────────────────── */
export interface AnalysisCompleteDetail {
  analysisId: string;
  verdict:    Verdict;
  confidence: number;
}

export interface UploadProgressDetail extends UploadProgress {
  uploadId: string;
}

export interface ThemeChangeDetail {
  theme:  ThemeMode;
  accent: AccentColor;
}

export interface ToastDetail {
  message:   string;
  type:      'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

/* ─── Typed CustomEvent wrappers ─────────────────────────────── */
export type AnalysisCompleteEvent = CustomEvent<AnalysisCompleteDetail>;
export type UploadProgressEvent   = CustomEvent<UploadProgressDetail>;
export type ThemeChangeEvent      = CustomEvent<ThemeChangeDetail>;
export type ToastEvent            = CustomEvent<ToastDetail>;

/* ─── Union ──────────────────────────────────────────────────── */
export type AppEvent =
  | AnalysisCompleteEvent
  | UploadProgressEvent
  | ThemeChangeEvent
  | ToastEvent;