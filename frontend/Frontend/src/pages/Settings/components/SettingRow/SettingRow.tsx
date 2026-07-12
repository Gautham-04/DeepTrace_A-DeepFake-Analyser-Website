import React from 'react';
import styles from './SettingRow.module.css';

interface SettingRowProps {
  label: string;
  description?: string;
  htmlFor?: string;
  children: React.ReactNode;
  danger?: boolean;
  last?: boolean;
}

export function SettingRow({
  label,
  description,
  htmlFor,
  children,
  danger = false,
  last = false,
}: SettingRowProps) {
  return (
    <div className={`${styles.row} ${last ? styles.last : ''} ${danger ? styles.danger : ''}`}>
      <div className={styles.labelGroup}>
        <label
          className={`${styles.label} ${danger ? styles.dangerLabel : ''}`}
          htmlFor={htmlFor}
        >
          {label}
        </label>
        {description && (
          <p className={styles.description}>{description}</p>
        )}
      </div>
      <div className={styles.control}>{children}</div>
    </div>
  );
}