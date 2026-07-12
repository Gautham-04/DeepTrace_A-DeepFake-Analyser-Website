import axiosInstance from './axios';
import type { UploadResponse, UploadProgress } from '../types/upload';

export const uploadApi = {
  uploadFile: (
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    return axiosInstance
      .post('/api/v1/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (onProgress && event.total) {
            onProgress({
              loaded: event.loaded,
              total: event.total,
              percentage: Math.round((event.loaded / event.total) * 100),
            });
          }
        },
      })
      .then((r) => r.data);
  },

  cancelUpload: (uploadId: string): Promise<void> =>
    axiosInstance.delete(`/api/v1/upload/${uploadId}`).then((r) => r.data),

  getUploadStatus: (uploadId: string): Promise<{ status: string; progress: number }> =>
    axiosInstance.get(`/api/v1/upload/${uploadId}/status`).then((r) => r.data),
};