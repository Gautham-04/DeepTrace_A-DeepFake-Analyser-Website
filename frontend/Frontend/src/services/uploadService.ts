import axios, { type AxiosProgressEvent } from 'axios';

const BASE = (import.meta.env.VITE_API_URL as string) ?? 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE,
  timeout: 120_000, // 2 min for large files
});

export interface UploadResponse {
  upload_id:   string;
  file_id:     string;
  file_name:   string;
  file_size:   number;
  mime_type:   string;
  analysis_id: string;
  status:      'uploaded' | 'queued' | 'processing';
}

export interface UploadProgress {
  loaded:     number;
  total:      number;
  percentage: number;
}

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
];

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4', 'video/webm', 'video/avi',
  'video/quicktime', 'video/mov', 'video/x-matroska',
];

export const ALL_ALLOWED_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  ...ALLOWED_VIDEO_TYPES,
];

function validateFile(
  file:      File,
  maxMb:     number = 100
): { valid: boolean; error?: string } {
  if (!ALL_ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: `Unsupported file type: ${file.type}` };
  }
  if (file.size > maxMb * 1024 * 1024) {
    return { valid: false, error: `File exceeds ${maxMb} MB limit.` };
  }
  return { valid: true };
}

export const uploadService = {
  validateFile,

  /* Upload a single file with progress */
  upload: async (
    file:        File,
    onProgress?: (p: UploadProgress) => void,
    maxMb        = 100
  ): Promise<UploadResponse> => {
    const validation = validateFile(file, maxMb);
    if (!validation.valid) throw new Error(validation.error);

    const formData = new FormData();
    formData.append('file', file);

    const { data } = await api.post<UploadResponse>(
      '/api/v1/upload',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e: AxiosProgressEvent) => {
          if (onProgress && e.total) {
            onProgress({
              loaded:     e.loaded,
              total:      e.total,
              percentage: Math.round((e.loaded / e.total) * 100),
            });
          }
        },
      }
    );

    return data;
  },

  /* Cancel an in-progress upload */
  cancel: async (uploadId: string): Promise<void> => {
    await api.delete(`/api/v1/upload/${uploadId}`);
  },

  /* Get upload status */
  getStatus: async (
    uploadId: string
  ): Promise<{ status: string; progress: number }> => {
    const { data } = await api.get<{ status: string; progress: number }>(
      `/api/v1/upload/${uploadId}/status`
    );
    return data;
  },

  /* Check if file is an image */
  isImage: (file: File): boolean =>
    ALLOWED_IMAGE_TYPES.includes(file.type),

  /* Check if file is a video */
  isVideo: (file: File): boolean =>
    ALLOWED_VIDEO_TYPES.includes(file.type),
};