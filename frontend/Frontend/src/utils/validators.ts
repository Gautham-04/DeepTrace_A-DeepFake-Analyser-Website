import { mbToBytes } from './formatBytes';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/avi', 'video/mov', 'video/quicktime'];
export const MAX_FILE_SIZE_MB = Number(import.meta.env.VITE_MAX_FILE_SIZE_MB ?? 100);

export const isValidFileType = (file: File): boolean =>
  [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES].includes(file.type);

export const isValidFileSize = (file: File, maxMb = MAX_FILE_SIZE_MB): boolean =>
  file.size <= mbToBytes(maxMb);

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export const validateFile = (file: File): ValidationResult => {
  if (!isValidFileType(file)) {
    return { valid: false, error: `Unsupported file type: ${file.type}` };
  }
  if (!isValidFileSize(file)) {
    return { valid: false, error: `File exceeds ${MAX_FILE_SIZE_MB}MB limit` };
  }
  return { valid: true };
};

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};