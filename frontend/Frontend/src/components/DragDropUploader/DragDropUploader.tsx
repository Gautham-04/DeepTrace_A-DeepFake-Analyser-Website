import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './DragDropUploader.module.css';
import { validateFile } from '../../utils/validators';

interface DragDropUploaderProps {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
}

export const DragDropUploader: React.FC<DragDropUploaderProps> = ({
  onFiles, accept = 'image/*,video/*', multiple = true, disabled = false,
}) => {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFiles = useCallback((files: FileList) => {
    const valid: File[] = [];
    const errors: string[] = [];
    Array.from(files).forEach((f) => {
      const v = validateFile(f);
      if (v.valid) valid.push(f);
      else errors.push(`${f.name}: ${v.error}`);
    });
    if (errors.length) setError(errors[0]);
    else setError(null);
    if (valid.length) onFiles(valid);
  }, [onFiles]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) processFiles(e.dataTransfer.files);
  }, [disabled, processFiles]);

  return (
    <div
      className={`${styles.zone} ${dragging ? styles.dragging : ''} ${disabled ? styles.disabled : ''}`}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className={styles.input}
        onChange={(e) => { if (e.target.files) processFiles(e.target.files); }}
        id="ddu-input"
      />
      <label htmlFor="ddu-input" className={styles.label}>
        <AnimatePresence mode="wait">
          <motion.div
            key={dragging ? 'drag' : 'idle'}
            className={styles.inner}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            <div className={styles.uploadIcon}>
              {dragging ? '📂' : '⬆'}
            </div>
            <p className={styles.primary}>
              {dragging ? 'Drop to analyze' : 'Drag & drop or click to upload'}
            </p>
            <p className={styles.secondary}>Supports images and video up to 100MB</p>
          </motion.div>
        </AnimatePresence>
      </label>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
};