import axios from 'axios';
import type { AnalysisResult } from '../contexts/AnalysisContext';

const BASE = (import.meta.env.VITE_API_URL as string) ?? 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT ?? 30000),
  headers: { 'Content-Type': 'application/json' },
});

export interface AnalysisStatus {
  id:         string;
  status:     'queued' | 'processing' | 'completed' | 'failed';
  progress:   number;
  message?:   string;
  created_at: string;
  updated_at: string;
}

export const analysisService = {
  /* Get full result */
  getResult: async (analysisId: string): Promise<AnalysisResult> => {
    const { data } = await api.get<AnalysisResult>(
      `/api/v1/analysis/${analysisId}`
    );
    return data;
  },

  /* Poll status */
  getStatus: async (analysisId: string): Promise<AnalysisStatus> => {
    const { data } = await api.get<AnalysisStatus>(
      `/api/v1/analysis/${analysisId}/status`
    );
    return data;
  },

  /* List all analyses */
  listAll: async (
    page  = 1,
    limit = 20
  ): Promise<{ results: AnalysisResult[]; total: number }> => {
    const { data } = await api.get('/api/v1/analysis', {
      params: { page, limit },
    });
    return data as { results: AnalysisResult[]; total: number };
  },

  /* Delete single analysis */
  delete: async (analysisId: string): Promise<void> => {
    await api.delete(`/api/v1/analysis/${analysisId}`);
  },

  /* Fetch GradCAM image URL */
  getGradCAM: async (
    analysisId: string
  ): Promise<{ image_url: string }> => {
    const { data } = await api.get<{ image_url: string }>(
      `/api/v1/analysis/${analysisId}/gradcam`
    );
    return data;
  },

  /* Fetch video frames */
  getFrames: async (
    analysisId: string
  ): Promise<{ frames: string[]; timestamps: number[] }> => {
    const { data } = await api.get<{
      frames: string[];
      timestamps: number[];
    }>(`/api/v1/analysis/${analysisId}/frames`);
    return data;
  },

  /* Poll until completed or failed */
  pollUntilDone: async (
    analysisId:  string,
    onProgress?: (status: AnalysisStatus) => void,
    intervalMs = 2000,
    maxAttempts = 60
  ): Promise<AnalysisResult> => {
    for (let i = 0; i < maxAttempts; i++) {
      const status = await analysisService.getStatus(analysisId);
      onProgress?.(status);

      if (status.status === 'completed') {
        return analysisService.getResult(analysisId);
      }

      if (status.status === 'failed') {
        throw new Error(status.message ?? 'Analysis failed on the server.');
      }

      if (i < maxAttempts - 1) {
        await new Promise<void>((res) => setTimeout(res, intervalMs));
      }
    }

    throw new Error('Analysis timed out after maximum polling attempts.');
  },
};