import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from 'react';

export interface UploadProgress {
  loaded:     number;
  total:      number;
  percentage: number;
}

export interface UploadedFile {
  id:        string;
  file:      File;
  preview?:  string;
  progress:  UploadProgress;
  status:    'idle' | 'uploading' | 'done' | 'error';
  error?:    string;
  uploadId?: string;
}

interface UploadContextValue {
  files:       UploadedFile[];
  addFile:     (file: File, preview?: string) => string;
  updateFile:  (id: string, patch: Partial<UploadedFile>) => void;
  removeFile:  (id: string) => void;
  clearFiles:  () => void;
  activeFile:  UploadedFile | null;
  setActiveId: (id: string | null) => void;
}

const UploadContext = createContext<UploadContextValue | null>(null);

export function UploadProvider({ children }: { children: React.ReactNode }) {
  const [files,    setFiles]    = useState<UploadedFile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const addFile = useCallback((file: File, preview?: string): string => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const entry: UploadedFile = {
      id,
      file,
      preview,
      progress: { loaded: 0, total: file.size, percentage: 0 },
      status:   'idle',
    };
    setFiles((prev) => [...prev, entry]);
    setActiveId(id);
    return id;
  }, []);

  const updateFile = useCallback(
    (id: string, patch: Partial<UploadedFile>) => {
      setFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, ...patch } : f))
      );
    },
    []
  );

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((f) => f.id !== id);
    });
    setActiveId((prev) => (prev === id ? null : prev));
  }, []);

  const clearFiles = useCallback(() => {
    setFiles((prev) => {
      prev.forEach((f) => {
        if (f.preview) URL.revokeObjectURL(f.preview);
      });
      return [];
    });
    setActiveId(null);
  }, []);

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeId) ?? null,
    [files, activeId]
  );

  const value = useMemo<UploadContextValue>(
    () => ({
      files, addFile, updateFile, removeFile, clearFiles,
      activeFile, setActiveId,
    }),
    [files, addFile, updateFile, removeFile, clearFiles, activeFile]
  );

  return (
    <UploadContext.Provider value={value}>
      {children}
    </UploadContext.Provider>
  );
}

export function useUploadContext(): UploadContextValue {
  const ctx = useContext(UploadContext);
  if (!ctx) throw new Error('useUploadContext must be used within UploadProvider');
  return ctx;
}

export { UploadContext };