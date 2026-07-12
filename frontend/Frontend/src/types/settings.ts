export type ThemeMode = 'dark' | 'light' | 'system';
export type ConfidenceDisplay = 'percentage' | 'score' | 'both';

export interface AppSettings {
  theme: ThemeMode;
  language: string;
  confidence_display: ConfidenceDisplay;
  auto_analyze: boolean;
  save_history: boolean;
  notifications_enabled: boolean;
  max_file_size_mb: number;
  allowed_formats: string[];
  api_timeout_ms: number;
}