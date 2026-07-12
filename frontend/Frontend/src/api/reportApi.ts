import axiosInstance from './axios';
import type { Report, ReportMeta } from '../types/report';

export const reportApi = {
  generate: (analysisId: string): Promise<Report> =>
    axiosInstance.post(`/api/v1/reports/generate`, { analysis_id: analysisId }).then((r) => r.data),

  getById: (reportId: string): Promise<Report> =>
    axiosInstance.get(`/api/v1/reports/${reportId}`).then((r) => r.data),

  listAll: (page = 1, limit = 20): Promise<{ reports: ReportMeta[]; total: number }> =>
    axiosInstance.get('/api/v1/reports', { params: { page, limit } }).then((r) => r.data),

  downloadPDF: (reportId: string): Promise<Blob> =>
    axiosInstance
      .get(`/api/v1/reports/${reportId}/pdf`, { responseType: 'blob' })
      .then((r) => r.data),

  share: (reportId: string): Promise<{ share_url: string; expires_at: string }> =>
    axiosInstance.post(`/api/v1/reports/${reportId}/share`).then((r) => r.data),

  delete: (reportId: string): Promise<void> =>
    axiosInstance.delete(`/api/v1/reports/${reportId}`).then((r) => r.data),
};