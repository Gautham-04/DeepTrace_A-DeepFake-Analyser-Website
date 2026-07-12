import { createObjectURL, revokeObjectURL, getImageDimensions } from './imageUtils';
import { extractVideoMetadata } from './videoUtils';

/* ─── Determine media type from File ─────────────────────────── */
export function getMediaType(file: File): 'image' | 'video' | 'unknown' {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  return 'unknown';
}

/* ─── Extract lowercase extension without dot ────────────────── */
export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  if (parts.length < 2) return '';
  return parts[parts.length - 1].toLowerCase();
}

/* ─── MIME type to short category label ──────────────────────── */
const MIME_CATEGORY: Record<string, string> = {
  'image/jpeg':       'JPEG',
  'image/jpg':        'JPG',
  'image/png':        'PNG',
  'image/webp':       'WebP',
  'image/gif':        'GIF',
  'image/avif':       'AVIF',
  'video/mp4':        'MP4',
  'video/webm':       'WebM',
  'video/avi':        'AVI',
  'video/quicktime':  'MOV',
  'video/mov':        'MOV',
  'video/x-matroska': 'MKV',
};

export function getMimeCategory(mimeType: string): string {
  return (
    MIME_CATEGORY[mimeType.toLowerCase()] ??
    mimeType.split('/')[1]?.toUpperCase() ??
    'Unknown'
  );
}

/* ─── Generate a thumbnail dataURL from any media File ───────── */
export async function generateThumbnail(
  file:    File,
  maxDim:  number = 320
): Promise<string> {
  const type = getMediaType(file);

  if (type === 'image') {
    return generateImageThumbnail(file, maxDim);
  }

  if (type === 'video') {
    return generateVideoThumbnail(file, maxDim);
  }

  return '';
}

async function generateImageThumbnail(
  file:   File,
  maxDim: number
): Promise<string> {
  return new Promise((resolve) => {
    const url = createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const ratio  = Math.min(maxDim / img.width, maxDim / img.height, 1);
      const canvas = document.createElement('canvas');
      canvas.width  = Math.round(img.width  * ratio);
      canvas.height = Math.round(img.height * ratio);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        revokeObjectURL(url);
        resolve('');
        return;
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };

    img.onerror = () => {
      revokeObjectURL(url);
      resolve('');
    };

    img.src = url;
  });
}

async function generateVideoThumbnail(
  file:   File,
  maxDim: number
): Promise<string> {
  return new Promise((resolve) => {
    const url   = createObjectURL(file);
    const video = document.createElement('video');

    video.preload    = 'metadata';
    video.muted      = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      /* Seek to 1 second or 10% of duration, whichever is shorter */
      video.currentTime = Math.min(1, video.duration * 0.1);
    };

    video.onseeked = () => {
      const ratio  = Math.min(
        maxDim / video.videoWidth,
        maxDim / video.videoHeight,
        1
      );
      const canvas = document.createElement('canvas');
      canvas.width  = Math.round(video.videoWidth  * ratio);
      canvas.height = Math.round(video.videoHeight * ratio);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        revokeObjectURL(url);
        resolve('');
        return;
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };

    video.onerror = () => {
      revokeObjectURL(url);
      resolve('');
    };

    video.src = url;
  });
}

/* ─── Get dimensions for any media file ──────────────────────── */
export async function getMediaDimensions(
  file: File
): Promise<{ width: number; height: number } | null> {
  const type = getMediaType(file);

  if (type === 'image') {
    const url = createObjectURL(file);
    try {
      const dims = await getImageDimensions(url);
      return dims;
    } catch {
      return null;
    } finally {
      revokeObjectURL(url);
    }
  }

  if (type === 'video') {
    try {
      const meta = await extractVideoMetadata(file);
      return { width: meta.width, height: meta.height };
    } catch {
      return null;
    }
  }

  return null;
}

/* ─── Check if file is an accepted image type ────────────────── */
export function isAcceptedImage(file: File): boolean {
  return [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
  ].includes(file.type);
}

/* ─── Check if file is an accepted video type ────────────────── */
export function isAcceptedVideo(file: File): boolean {
  return [
    'video/mp4',
    'video/webm',
    'video/avi',
    'video/quicktime',
    'video/mov',
    'video/x-matroska',
  ].includes(file.type);
}

/* ─── Format resolution string ───────────────────────────────── */
export function formatResolution(
  width:  number,
  height: number
): string {
  const mp = ((width * height) / 1_000_000).toFixed(1);

  if (width >= 3840) return `4K (${width}×${height})`;
  if (width >= 2560) return `2K (${width}×${height})`;
  if (width >= 1920) return `FHD (${width}×${height})`;
  if (width >= 1280) return `HD (${width}×${height})`;

  return `${width}×${height} (${mp}MP)`;
}

/* ─── Estimate video file bitrate in kbps ────────────────────── */
export function estimateBitrate(
  fileSizeBytes: number,
  durationSecs:  number
): number {
  if (durationSecs <= 0) return 0;
  return Math.round((fileSizeBytes * 8) / durationSecs / 1000);
}