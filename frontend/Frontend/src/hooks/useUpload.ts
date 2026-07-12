import { useState, useCallback } from 'react';
import { uploadApi } from '../api/uploadApi';
import { validateFile } from '../utils/validators';
import type { UploadedFile, UploadProgress } from '../types/upload';
import { createObjectURL, revokeObjectURL } from '../utils/imageUtils';

export const useUpload = () => {
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const addFile = useCallback((file: File) => {
    const validation = validateFile(file);
    if (!validation.valid) {
      return { error: validation.error };
    }

    const preview = file.type.startsWith('image/') ? createObjectURL(file) : undefined;

    const uploaded: UploadedFile = {
      id: `${Date.now()}-${Math.random()}`,
      file,
      preview,
      progress: { loaded: 0, total: file.size, percentage: 0 },
      status: 'idle',
    };

    setFiles((prev) => [...prev, uploaded]);
    return { id: uploaded.id };
  }, []);

  const uploadFile = useCallback(async (id: string) => {
    const entry = files.find((f) => f.id === id);
    if (!entry) return;

    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: 'uploading' } : f))
    );

    try {
      const response = await uploadApi.uploadFile(
        entry.file,
        (progress: UploadProgress) => {
          setFiles((prev) =>
            prev.map((f) => (f.id === id ? { ...f, progress } : f))
          );
        }
      );
      setFiles((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, status: 'done', response } : f
        )
      );
      return response;
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Upload failed';
      setFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: 'error', error } : f))
      );
    }import { useState, useEffect, useCallback } from 'react';
import { historyApi } from '../api/historyApi';
import type { HistoryEntry, HistoryFilter } from '../types/history';

export const useHistory = (initialFilter?: HistoryFilter) => {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<HistoryFilter>(initialFilter ?? { page: 1, limit: 20 });

  const fetch = useCallback(async (f: HistoryFilter = filter) => {
    setLoading(true);
    setError(null);
    try {
      const res = await historyApi.getAll(f);
      setEntries(res.entries);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetch(); }, []);

  const deleteEntry = useCallback(async (id: string) => {
    await historyApi.delete(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setTotal((t) => t - 1);
  }, []);

  const clearAll = useCallback(async () => {
    await historyApi.clearAll();
    setEntries([]);
    setTotal(0);
  }, []);

  const updateFilter = useCallback((f: Partial<HistoryFilter>) => {
    setFilter((prev) => {
      const next = { ...prev, ...f };
      fetch(next);
      return next;
    });
  }, [fetch]);

  return { entries, total, loading, error, filter, updateFilter, deleteEntry, clearAll, refetch: fetch };
};
  }, [files]);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.preview) revokeObjectURL(target.preview);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const clearAll = useCallback(() => {
    files.forEach((f) => { if (f.preview) revokeObjectURL(f.preview); });
    setFiles([]);
  }, [files]);

  return { files, addFile, uploadFile, removeFile, clearAll };
};