import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './LoadingOverlay.module.css';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ visible, message = 'Processing…' }) => (
  <AnimatePresence>
    {visible && (
      <motion.div
        className={styles.overlay}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className={styles.content}>
          <div className={styles.spinner} />
          <p className={styles.message}>{message}</p>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);