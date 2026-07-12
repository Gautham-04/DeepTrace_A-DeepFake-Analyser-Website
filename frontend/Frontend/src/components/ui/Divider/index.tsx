import React from 'react';
import styles from './Divider.module.css';

interface DividerProps {
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const Divider: React.FC<DividerProps> = ({
  label,
  orientation = 'horizontal',
  className,
}) => {
  if (orientation === 'vertical') {
    return <div className={`${styles.vertical} ${className ?? ''}`} role="separator" />;
  }

  return (
    <div className={`${styles.horizontal} ${className ?? ''}`} role="separator">
      {label && (
        <>
          <span className={styles.line} />
          <span className={styles.label}>{label}</span>
          <span className={styles.line} />
        </>
      )}
      {!label && <span className={styles.lineFull} />}
    </div>
  );
};