import axios from 'axios';

const BASE = (import.meta.env.VITE_API_URL as string) ?? 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT ?? 30000),
  headers: { 'Content-Type': 'application/json' },
});

export interface AppSettings {
  theme:                 'dark' | 'light' | 'system';
  language:              string;
  confidence_display:    'percentage' | 'score' | 'both';
  auto_analyze:          boolean;
  save_history:          boolean;
  notifications_enabled: boolean;
  max_file_size_mb:      number;
  allowed_formats:       string[];
  api_timeout_ms:        number;
}

export const settingsService = {
  /* Fetch settings from backend */
  get: async (): Promise<AppSettings> => {
    const { data } = await api.get<AppSettings>('/api/v1/settings');
    return data;
  },

  /* Update settings on backend */
  update: async (
    settings: Partial<AppSettings>
  ): Promise<AppSettings> => {
    const { data } = await api.put<AppSettings>(
      '/api/v1/settings',
      settings
    );
    return data;
  },

  /* Reset backend settings to defaults */
  reset: async (): Promise<AppSettings> => {
    const { data } = await api.post<AppSettings>(
      '/api/v1/settings/reset'
    );
    return data;
  },

  /* Save to localStorage only (offline fallback) */
  saveLocal: (settings: Partial<AppSettings>): void => {
    try {
      const existing = settingsService.loadLocal();
      localStorage.setItem(
        'dt_settings',
        JSON.stringify({ ...existing, ...settings })
      );
    } catch { /* storage full */ }
  },

  /* Load from localStorage */
  loadLocal: (): Partial<AppSettings> => {
    try {
      const raw = localStorage.getItem('dt_settings');
      return raw ? (JSON.parse(raw) as Partial<AppSettings>) : {};
    } catch {
      return {};
    }
  },

  /* Sync: try backend first, fall back to local */
  syncSettings: async (): Promise<Partial<AppSettings>> => {
    try {
      return await settingsService.get();
    } catch {
      return settingsService.loadLocal();
    }
  },

  /* Save: try backend, always save local too */
  persistSettings: async (
    settings: Partial<AppSettings>
  ): Promise<void> => {
    settingsService.saveLocal(settings);
    try {
      await settingsService.update(settings);
    } catch { /* backend unavailable — local save is enough */ }
  },
};