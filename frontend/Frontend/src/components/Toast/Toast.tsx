import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Toast.module.css';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  id: string;
  message: string;
  type?: ToastType;
  duration?: number;
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({
  id, message, type = 'info', duration = 4000, onDismiss,
}) => {
  useEffect(() => {
    const t = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(t);
  }, [id, duration, onDismiss]);

  return (
    <AnimatePresence>
      <motion.div
        className={`${styles.toast} ${styles[type]}`}
        initial={{ opacity: 0, x: 80 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 80 }}
        transition={{ duration: 0.25 }}
        role="alert"
      >
        <span className={styles.icon}>{iconMap[type]}</span>
        <p className={styles.message}>{message}</p>
        <button className={styles.close} onClick={() => onDismiss(id)} aria-label="Dismiss">✕</button>
      </motion.div>
    </AnimatePresence>
  );
};

const iconMap: Record<ToastType, string> = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};