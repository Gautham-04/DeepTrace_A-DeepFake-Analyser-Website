import React from 'react';
import styles from './UploadZone.module.css';
import { DragDropUploader } from '../DragDropUploader';
import { FileCard } from '../FileCard';
import { useUpload } from '../../hooks/useUpload';

interface UploadZoneProps {
  onAnalyze?: (analysisId: string) => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onAnalyze }) => {
  const { files, addFile, uploadFile, removeFile } = useUpload();

  const handleFiles = async (incoming: File[]) => {
    for (const f of incoming) {
      const result = addFile(f);
      if (!result.error && result.id) {
        const response = await uploadFile(result.id);
        if (response?.analysis_id) {
          onAnalyze?.(response.analysis_id);
        }
      }
    }
  };

  return (
    <div className={styles.wrapper}>
      <DragDropUploader onFiles={handleFiles} />
      {files.length > 0 && (
        <div className={styles.fileList}>
          {files.map((f) => (
            <FileCard key={f.id} file={f} onRemove={removeFile} />
          ))}
        </div>
      )}
    </div>
  );
};