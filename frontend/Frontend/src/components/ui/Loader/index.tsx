import React from 'react';
import { motion } from 'framer-motion';
import styles from './Loader.module.css';

export type LoaderVariant = 'spinner' | 'bars' | 'dots' | 'ring';
export type LoaderSize = 'sm' | 'md' | 'lg';

export interface LoaderProps {
  variant?: LoaderVariant;
  size?: LoaderSize;
  label?: string;
  className?: string;
}

export const Loader: React.FC<LoaderProps> = ({
  variant = 'spinner',
  size = 'md',
  label,
  className,
}) => {
  const sizeMap = { sm: 20, md: 32, lg: 48 };
  const px = sizeMap[size];

  const inner = {
    spinner: (
      <div
        className={`${styles.spinner} ${styles[size]}`}
        role="status"
        aria-label={label ?? 'Loading'}
      />
    ),
    ring: (
      <svg
        width={px}
        height={px}
        viewBox="0 0 48 48"
        className={styles.ring}
        aria-label={label ?? 'Loading'}
        role="status"
      >
        <circle cx="24" cy="24" r="20" className={styles.ringTrack} />
        <motion.circle
          cx="24"
          cy="24"
          r="20"
          className={styles.ringFill}
          strokeDasharray="125.6"
          strokeDashoffset={94.2}
          animate={{ rotate: 360 }}
          transition={{ duration: 1.1, ease: 'linear', repeat: Infinity }}
          style={{ transformOrigin: '24px 24px' }}
        />
      </svg>
    ),
    bars: (
      <div className={`${styles.bars} ${styles[size]}`} role="status" aria-label={label ?? 'Loading'}>
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className={styles.bar}
            animate={{ scaleY: [0.35, 1, 0.35] }}
            transition={{ duration: 0.85, repeat: Infinity, delay: i * 0.1, ease: 'easeInOut' }}
          />
        ))}
      </div>
    ),
    dots: (
      <div className={`${styles.dots} ${styles[size]}`} role="status" aria-label={label ?? 'Loading'}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className={styles.dot}
            animate={{ scale: [0.5, 1, 0.5], opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2, ease: 'easeInOut' }}
          />
        ))}
      </div>
    ),
  }[variant];

  return (
    <div className={`${styles.wrapper} ${className ?? ''}`}>
      {inner}
      {label && <p className={`${styles.label} ${styles[size]}`}>{label}</p>}
    </div>
  );
};