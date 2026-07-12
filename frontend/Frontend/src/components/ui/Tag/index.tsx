import React from 'react';
import styles from './Tag.module.css';

interface TagProps {
  children: React.ReactNode;
  onRemove?: () => void;
  color?: string;
  className?: string;
}

export const Tag: React.FC<TagProps> = ({ children, onRemove, color, className }) => (
  <span
    className={`${styles.tag} ${className ?? ''}`}
    style={color ? { borderColor: color, color, background: `${color}18` } : undefined}
  >
    {children}
    {onRemove && (
      <button
        className={styles.remove}
        onClick={onRemove}
        aria-label={`Remove ${children}`}
      >
        ×
      </button>
    )}
  </span>
);