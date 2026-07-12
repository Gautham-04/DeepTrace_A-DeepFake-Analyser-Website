import React from 'react';
import styles from './SkeletonLoader.module.css';

interface SkeletonLoaderProps {
  width?: string;
  height?: string;
  borderRadius?: string;
  className?: string;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = '16px',
  borderRadius = '4px',
  className,
}) => (
  <div
    className={`${styles.skeleton} ${className ?? ''}`}
    style={{ width, height, borderRadius }}
    aria-hidden="true"
  />
);