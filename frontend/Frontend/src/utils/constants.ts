export const APP_NAME = 'DeepTrace';
export const APP_VERSION = import.meta.env.VITE_APP_VERSION ?? '1.0.0';
export const SUPPORT_EMAIL = 'support@deeptrace.ai';

export const POLL_INTERVAL_MS = 2000;
export const TOAST_DURATION_MS = 4000;
export const DEBOUNCE_DELAY_MS = 300;

export const LOCAL_STORAGE_KEYS = {
  THEME: 'dt_theme',
  SETTINGS: 'dt_settings',
  ACCESS_TOKEN: 'dt_access_token',
  HISTORY_CACHE: 'dt_history_cache',
} as const;