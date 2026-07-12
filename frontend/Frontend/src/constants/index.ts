export * from './routes';
export * from './apiEndpoints';
export * from './theme';
export * from './colors';
export * from './animations';

/* ─── File constraints ───────────────────────────────────────── */
const _MAX_SIZE_MB    = Number(import.meta.env.VITE_MAX_FILE_SIZE_MB ?? 100);
const _MAX_SIZE_BYTES = _MAX_SIZE_MB * 1024 * 1024;

export const FILE_CONSTRAINTS = {
  MAX_SIZE_MB:          _MAX_SIZE_MB,
  MAX_SIZE_BYTES:       _MAX_SIZE_BYTES,
  ALLOWED_IMAGE_TYPES:  [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
  ] as const,
  ALLOWED_VIDEO_TYPES:  [
    'video/mp4',
    'video/webm',
    'video/avi',
    'video/mov',
    'video/quicktime',
    'video/x-matroska',
  ] as const,
  ALL_TYPES: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
    'video/mp4',
    'video/webm',
    'video/avi',
    'video/mov',
    'video/quicktime',
    'video/x-matroska',
  ] as const,
} as const;

/* ─── App metadata ───────────────────────────────────────────── */
export const APP_META = {
  NAME:          (import.meta.env.VITE_APP_NAME    as string | undefined) ?? 'DeepTrace',
  VERSION:       (import.meta.env.VITE_APP_VERSION as string | undefined) ?? '1.0.0',
  DESCRIPTION:   'AI-powered media forensics and deepfake detection platform.',
  SUPPORT_EMAIL: 'support@deeptrace.ai',
  DOCS_URL:      'https://docs.deeptrace.ai',
  GITHUB_URL:    'https://github.com/deeptrace-ai/platform',
} as const;

/* ─── Poll configuration ─────────────────────────────────────── */
export const POLL_CONFIG = {
  INTERVAL_MS:    2_000,
  MAX_ATTEMPTS:   60,
  RETRY_DELAY_MS: 3_000,
  WS_RECONNECTS:  3,
} as const;

/* ─── Local storage keys ─────────────────────────────────────── */
export const STORAGE_KEYS = {
  THEME:   'dt_theme',
  ACCENT:  'dt_accent',
  SETTINGS:'dt_settings',
  TOKEN:   'dt_access_token',
  HISTORY: 'dt_history_cache',
  SIDEBAR: 'dt_sidebar_collapsed',
} as const;

/* ─── Z-index scale ──────────────────────────────────────────── */
export const Z_INDEX = {
  BASE:    0,
  RAISED:  10,
  STICKY:  100,
  OVERLAY: 200,
  MODAL:   500,
  TOAST:   700,
  TOOLTIP: 900,
} as const;

/* ─── Breakpoints ─────────────────────────────────────────────── */
export const BREAKPOINTS = {
  SM:  640,
  MD:  768,
  LG:  1024,
  XL:  1280,
  XXL: 1536,
} as const;

/* ─── Toast durations ────────────────────────────────────────── */
export const TOAST_DURATION = {
  SHORT:  2_500,
  NORMAL: 4_000,
  LONG:   6_000,
} as const;

/* ─── Animation durations (ms) ───────────────────────────────── */
export const TRANSITION_MS = {
  INSTANT: 100,
  FAST:    200,
  NORMAL:  350,
  SLOW:    600,
} as const;

/* ─── Debounce presets ───────────────────────────────────────── */
export const DEBOUNCE_MS = {
  INPUT:  300,
  SEARCH: 450,
  RESIZE: 150,
} as const;