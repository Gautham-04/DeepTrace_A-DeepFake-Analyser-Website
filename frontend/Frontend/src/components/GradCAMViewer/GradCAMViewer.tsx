import React, { useState } from 'react';
import styles from './GradCAMViewer.module.css';
import { SkeletonLoader } from '../SkeletonLoader';

interface GradCAMViewerProps {
  originalUrl: string;
  gradcamUrl: string;
  alt?: string;
}

export const GradCAMViewer: React.FC<GradCAMViewerProps> = ({
  originalUrl, gradcamUrl, alt = 'Analysis image',
}) => {
  const [view, setView] = useState<'original' | 'gradcam' | 'overlay'>('original');
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={styles.wrapper}>
      <div className={styles.tabs}>
        {(['original', 'gradcam', 'overlay'] as const).map((v) => (
          <button
            key={v}
            className={`${styles.tab} ${view === v ? styles.active : ''}`}
            onClick={() => { setLoaded(false); setView(v); }}
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>
      <div className={styles.frame}>
        {!loaded && <SkeletonLoader height="300px" borderRadius="8px" />}
        {view === 'overlay' ? (
          <div className={styles.overlay}>
            <img src={originalUrl} alt={alt} className={styles.img} onLoad={() => setLoaded(true)} />
            <img src={gradcamUrl} alt="GradCAM overlay" className={`${styles.img} ${styles.overlayCam}`} />
          </div>
        ) : (
          <img
            src={view === 'original' ? originalUrl : gradcamUrl}
            alt={alt}
            className={styles.img}
            onLoad={() => setLoaded(true)}
            style={{ display: loaded ? 'block' : 'none' }}
          />
        )}
      </div>
    </div>
  );
};