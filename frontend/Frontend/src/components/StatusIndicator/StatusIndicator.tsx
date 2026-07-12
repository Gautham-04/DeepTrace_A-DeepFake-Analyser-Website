import React from 'react';
import styles from './StatusIndicator.module.css';

type Status = 'online' | 'offline' | 'processing' | 'warning';

interface StatusIndicatorProps {
  status: Status;
  label?: string;
}

const statusConfig: Record<Status, { color: string; label: string; pulse: boolean }> = {
  online:     { color: '#00E676', label: 'Online',     pulse: false },
  offline:    { color: '#FF1744', label: 'Offline',    pulse: false },
  processing: { color: '#00F5FF', label: 'Processing', pulse: true  },
  warning:    { color: '#FFB300', label: 'Warning',    pulse: true  },
};

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, label }) => {
  const cfg = statusConfig[status];
  return (
    <div className={styles.wrapper}>
      <span
        className={`${styles.dot} ${cfg.pulse ? styles.pulse : ''}`}
        style={{ background: cfg.color, boxShadow: `0 0 8px ${cfg.color}` }}
      />
      <span className={styles.label}>{label ?? cfg.label}</span>
    </div>
  );
};