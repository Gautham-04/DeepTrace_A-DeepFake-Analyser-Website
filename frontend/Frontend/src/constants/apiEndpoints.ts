const BASE = '/api/v1';

export const API_ENDPOINTS = {
  HEALTH: `${BASE}/health`,
  PING: `${BASE}/ping`,

  UPLOAD: `${BASE}/upload`,
  UPLOAD_STATUS: (id: string) => `${BASE}/upload/${id}/status`,

  ANALYSIS: `${BASE}/analysis`,
  ANALYSIS_BY_ID: (id: string) => `${BASE}/analysis/${id}`,
  ANALYSIS_STATUS: (id: string) => `${BASE}/analysis/${id}/status`,
  ANALYSIS_GRADCAM: (id: string) => `${BASE}/analysis/${id}/gradcam`,
  ANALYSIS_FRAMES: (id: string) => `${BASE}/analysis/${id}/frames`,

  HISTORY: `${BASE}/history`,
  HISTORY_BY_ID: (id: string) => `${BASE}/history/${id}`,
  HISTORY_SEARCH: `${BASE}/history/search`,

  REPORTS: `${BASE}/reports`,
  REPORT_BY_ID: (id: string) => `${BASE}/reports/${id}`,
  REPORT_GENERATE: `${BASE}/reports/generate`,
  REPORT_PDF: (id: string) => `${BASE}/reports/${id}/pdf`,
  REPORT_SHARE: (id: string) => `${BASE}/reports/${id}/share`,

  SETTINGS: `${BASE}/settings`,
  SETTINGS_RESET: `${BASE}/settings/reset`,
} as const;