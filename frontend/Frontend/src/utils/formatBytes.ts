export const formatBytes = (bytes: number, decimals = 2): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = Math.max(0, decimals);
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

export const bytesToMB = (bytes: number): number =>
  parseFloat((bytes / (1024 * 1024)).toFixed(2));

export const mbToBytes = (mb: number): number => mb * 1024 * 1024;