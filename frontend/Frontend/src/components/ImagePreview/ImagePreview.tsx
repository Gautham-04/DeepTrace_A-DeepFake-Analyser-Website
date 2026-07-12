import React, { useState } from 'react';
import styles from './ImagePreview.module.css';
import { SkeletonLoader } from '../SkeletonLoader';

interface ImagePreviewProps {
  src: string;
  alt?: string;
  maxHeight?: number;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({
  src, alt = 'Preview', maxHeight = 480,
}) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className={styles.error}>
        <span>⚠</span>
        <p>Failed to load image</p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper} style={{ maxHeight }}>
      {!loaded && <SkeletonLoader height={`${maxHeight}px`} borderRadius="8px" />}
      <img
        src={src}
        alt={alt}
        className={styles.img}
        style={{ display: loaded ? 'block' : 'none', maxHeight }}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
      />
    </div>
  );
};