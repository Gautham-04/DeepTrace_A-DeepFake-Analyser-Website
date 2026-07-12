import React, { useState } from 'react';
import styles from './FrameViewer.module.css';
import { PredictionBadge } from '../PredictionBadge';
import type { FrameAnalysis } from '../../types/analysis';
import { formatTimestamp } from '../../utils/videoUtils';
import { confidenceToPercent } from '../../utils/confidenceUtils';

interface FrameViewerProps {
  frames: FrameAnalysis[];
  frameUrls: string[];
}

export const FrameViewer: React.FC<FrameViewerProps> = ({ frames, frameUrls }) => {
  const [selected, setSelected] = useState(0);
  const current = frames[selected];

  return (
    <div className={styles.wrapper}>
      <div className={styles.main}>
        <img src={frameUrls[selected]} alt={`Frame ${selected}`} className={styles.preview} />
        {current && (
          <div className={styles.info}>
            <PredictionBadge verdict={current.verdict} />
            <span className={styles.ts}>{formatTimestamp(current.timestamp)}</span>
            <span className={styles.conf}>{confidenceToPercent(current.confidence)}%</span>
          </div>
        )}
      </div>
      <div className={styles.strip}>
        {frames.map((f, i) => (
          <button
            key={i}
            className={`${styles.thumb} ${selected === i ? styles.selected : ''}`}
            onClick={() => setSelected(i)}
          >
            <img src={frameUrls[i]} alt={`Frame ${i}`} className={styles.thumbImg} />
            <span className={styles.thumbTs}>{formatTimestamp(f.timestamp)}</span>
          </button>
        ))}
      </div>
    </div>
  );
};