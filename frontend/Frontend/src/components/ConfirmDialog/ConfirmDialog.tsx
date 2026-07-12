import React from 'react';
import { Modal } from '../Modal';
import styles from './ConfirmDialog.module.css';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  destructive = false, onConfirm, onCancel,
}) => (
  <Modal open={open} onClose={onCancel} title={title} size="sm">
    <p className={styles.message}>{message}</p>
    <div className={styles.actions}>
      <button className={styles.cancel} onClick={onCancel}>{cancelLabel}</button>
      <button
        className={`${styles.confirm} ${destructive ? styles.destructive : ''}`}
        onClick={onConfirm}
      >
        {confirmLabel}
      </button>
    </div>
  </Modal>
);