import axios from 'axios';

const BASE = (import.meta.env.VITE_API_URL as string) ?? 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT ?? 30000),
  headers: { 'Content-Type': 'application/json' },
});

export interface ReportMeta {
  id:          string;
  analysis_id: string;
  file_name:   string;
  verdict:     string;
  confidence:  number;
  created_at:  string;
  share_url?:  string;
}

export interface Report extends ReportMeta {
  summary:          string;
  recommendations:  string[];
  technical_details: Record<string, unknown>;
  pdf_url?:         string;
}

export const reportService = {
  /* Generate a new report from an analysis */
  generate: async (analysisId: string): Promise<Report> => {
    const { data } = await api.post<Report>('/api/v1/reports/generate', {
      analysis_id: analysisId,
    });
    return data;
  },

  /* Fetch existing report */
  getById: async (reportId: string): Promise<Report> => {
    const { data } = await api.get<Report>(`/api/v1/reports/${reportId}`);
    return data;
  },

  /* List all reports */
  listAll: async (
    page  = 1,
    limit = 20
  ): Promise<{ reports: ReportMeta[]; total: number }> => {
    const { data } = await api.get('/api/v1/reports', {
      params: { page, limit },
    });
    return data as { reports: ReportMeta[]; total: number };
  },

  /* Download PDF as Blob */
  downloadPDF: async (reportId: string): Promise<Blob> => {
    const { data } = await api.get<Blob>(
      `/api/v1/reports/${reportId}/pdf`,
      { responseType: 'blob' }
    );
    return data;
  },

  /* Download CSV as Blob */
  downloadCSV: async (reportId: string): Promise<Blob> => {
    const { data } = await api.get<Blob>(
      `/api/v1/reports/${reportId}/csv`,
      { responseType: 'blob' }
    );
    return data;
  },

  /* Download JSON */
  downloadJSON: async (reportId: string): Promise<Blob> => {
    const { data } = await api.get<Blob>(
      `/api/v1/reports/${reportId}/json`,
      { responseType: 'blob' }
    );
    return data;
  },

  /* Generate share link */
  share: async (
    reportId: string
  ): Promise<{ share_url: string; expires_at: string }> => {
    const { data } = await api.post<{
      share_url:  string;
      expires_at: string;
    }>(`/api/v1/reports/${reportId}/share`);
    return data;
  },

  /* Delete report */
  delete: async (reportId: string): Promise<void> => {
    await api.delete(`/api/v1/reports/${reportId}`);
  },

  /* Helper — trigger browser download from Blob */
  triggerDownload: (blob: Blob, filename: string): void => {
    const url = URL.createObjectURL(blob);
    const a   = document.createElement('a');
    a.href     = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  /* One-call convenience: generate then download PDF */
  generateAndDownload: async (
    analysisId: string,
    fileName:   string
  ): Promise<void> => {
    const report = await reportService.generate(analysisId);
    const blob   = await reportService.downloadPDF(report.id);
    const ts     = new Date().toISOString().slice(0, 10);
    reportService.triggerDownload(blob, `DeepTrace_${fileName}_${ts}.pdf`);
  },

  /* Preview report URL (open in new tab) */
  previewReport: (reportId: string): void => {
    window.open(
      `${BASE}/api/v1/reports/${reportId}/preview`,
      '_blank',
      'noopener,noreferrer'
    );
  },
};