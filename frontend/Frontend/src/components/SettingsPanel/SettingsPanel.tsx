import React from 'react';
import styles from './SettingsPanel.module.css';
import { ThemeSwitcher } from '../ThemeSwitcher';

interface SettingsPanelProps {
  title: string;
  children: React.ReactNode;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ title, children }) => (
  <div className={styles.panel}>
    <h3 className={styles.title}>{title}</h3>
    <div className={styles.content}>{children}</div>
  </div>
);

export const SettingsRow: React.FC<{ label: string; description?: string; children: React.ReactNode }> = ({
  label, description, children,
}) => (
  <div className={styles.row}>
    <div className={styles.rowMeta}>
      <span className={styles.rowLabel}>{label}</span>
      {description && <span className={styles.rowDesc}>{description}</span>}
    </div>
    <div className={styles.rowControl}>{children}</div>
  </div>
);