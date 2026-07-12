import { EVENT_NAMES }        from '@/types/events';
import type {
  AnalysisCompleteDetail,
  UploadProgressDetail,
  ThemeChangeDetail,
  ToastDetail,
  AnalysisCompleteEvent,
  UploadProgressEvent,
  ThemeChangeEvent,
  ToastEvent,
} from '@/types/events';
import type { Verdict }      from '@/types/analysis';
import type { UploadProgress } from '@/types/upload';
import type { ThemeMode }    from '@/types/settings';
import type { AccentColor }  from '@/theme/cssVariables';

/* ─── Emitters ───────────────────────────────────────────────── */

export function emitAnalysisComplete(
  analysisId: string,
  verdict:    Verdict,
  confidence: number
): void {
  const detail: AnalysisCompleteDetail = { analysisId, verdict, confidence };
  window.dispatchEvent(
    new CustomEvent<AnalysisCompleteDetail>(
      EVENT_NAMES.ANALYSIS_COMPLETE,
      { detail, bubbles: true }
    )
  );
}

export function emitUploadProgress(
  uploadId: string,
  progress: UploadProgress
): void {
  const detail: UploadProgressDetail = { ...progress, uploadId };
  window.dispatchEvent(
    new CustomEvent<UploadProgressDetail>(
      EVENT_NAMES.UPLOAD_PROGRESS,
      { detail, bubbles: false }
    )
  );
}

export function emitThemeChange(
  theme:  ThemeMode,
  accent: AccentColor
): void {
  const detail: ThemeChangeDetail = { theme, accent };
  window.dispatchEvent(
    new CustomEvent<ThemeChangeDetail>(
      EVENT_NAMES.THEME_CHANGE,
      { detail, bubbles: false }
    )
  );
}

export function emitToast(
  message:   string,
  type:      ToastDetail['type'] = 'info',
  duration?: number
): void {
  const detail: ToastDetail = { message, type, duration };
  window.dispatchEvent(
    new CustomEvent<ToastDetail>(
      EVENT_NAMES.TOAST,
      { detail, bubbles: true }
    )
  );
}

/* ─── Listeners — each returns a cleanup function ────────────── */

export function onAnalysisComplete(
  handler: (e: AnalysisCompleteEvent) => void
): () => void {
  const listener = handler as EventListener;
  window.addEventListener(EVENT_NAMES.ANALYSIS_COMPLETE, listener);
  return () =>
    window.removeEventListener(EVENT_NAMES.ANALYSIS_COMPLETE, listener);
}

export function onUploadProgress(
  handler: (e: UploadProgressEvent) => void
): () => void {
  const listener = handler as EventListener;
  window.addEventListener(EVENT_NAMES.UPLOAD_PROGRESS, listener);
  return () =>
    window.removeEventListener(EVENT_NAMES.UPLOAD_PROGRESS, listener);
}

export function onThemeChange(
  handler: (e: ThemeChangeEvent) => void
): () => void {
  const listener = handler as EventListener;
  window.addEventListener(EVENT_NAMES.THEME_CHANGE, listener);
  return () =>
    window.removeEventListener(EVENT_NAMES.THEME_CHANGE, listener);
}

export function onToast(
  handler: (e: ToastEvent) => void
): () => void {
  const listener = handler as EventListener;
  window.addEventListener(EVENT_NAMES.TOAST, listener);
  return () =>
    window.removeEventListener(EVENT_NAMES.TOAST, listener);
}