export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadResponse {
  upload_id: string;
  file_id: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  analysis_id: string;
  status: 'uploaded' | 'queued' | 'processing';
}

export interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  progress: UploadProgress;
  status: 'idle' | 'uploading' | 'done' | 'error';
  response?: UploadResponse;
  error?: string;
}