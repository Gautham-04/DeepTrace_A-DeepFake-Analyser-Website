import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from 'react';

export type ConfidenceDisplay = 'percentage' | 'score' | 'both';

export interface AppSettings {
  theme:                 'dark' | 'light' | 'system';
  language:              string;
  confidence_display:    ConfidenceDisplay;
  auto_analyze:          boolean;
  save_history:          boolean;
  notifications_enabled: boolean;
  max_file_size_mb:      number;
  allowed_formats:       string[];
  api_timeout_ms:        number;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme:                 'dark',
  language:              'en',
  confidence_display:    'percentage',
  auto_analyze:          true,
  save_history:          true,
  notifications_enabled: true,
  max_file_size_mb:      100,
  allowed_formats:       [
    'image/jpeg', 'image/png', 'image/webp',
    'video/mp4',  'video/webm',
  ],
  api_timeout_ms: 30000,
};

interface SettingsContextValue {
  settings:      AppSettings;
  updateSetting: <K extends keyof AppSettings>(
    key:   K,
    value: AppSettings[K]
  ) => void;
  resetSettings: () => void;
  saveSettings:  () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const STORAGE_KEY = 'dt_settings';

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);

  /* Persist on every change */
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch { /* storage full */ }
  }, [settings]);

  const updateSetting = useCallback(
    <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const saveSettings = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch { /* noop */ }
  }, [settings]);

  const value = useMemo<SettingsContextValue>(
    () => ({ settings, updateSetting, resetSettings, saveSettings }),
    [settings, updateSetting, resetSettings, saveSettings]
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}

export { SettingsContext };