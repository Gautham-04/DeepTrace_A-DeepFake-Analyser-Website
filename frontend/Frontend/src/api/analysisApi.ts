import axiosInstance from './axios';
import type { AnalysisResult, AnalysisStatus } from '../types/analysis';

export const analysisApi = {
  getResult: (analysisId: string): Promise<AnalysisResult> =>
    axiosInstance.get(`/api/v1/analysis/${analysisId}`).then((r) => r.data),

  getStatus: (analysisId: string): Promise<AnalysisStatus> =>
    axiosInstance.get(`/api/v1/analysis/${analysisId}/status`).then((r) => r.data),

  listAll: (page = 1, limit = 20): Promise<{ results: AnalysisResult[]; total: number }> =>
    axiosInstance.get('/api/v1/analysis', { params: { page, limit } }).then((r) => r.data),

  delete: (analysisId: string): Promise<void> =>
    axiosInstance.delete(`/api/v1/analysis/${analysisId}`).then((r) => r.data),

  getGradCAM: (analysisId: string): Promise<{ image_url: string }> =>
    axiosInstance.get(`/api/v1/analysis/${analysisId}/gradcam`).then((r) => r.data),

  getFrames: (analysisId: string): Promise<{ frames: string[]; timestamps: number[] }> =>
    axiosInstance.get(`/api/v1/analysis/${analysisId}/frames`).then((r) => r.data),
};