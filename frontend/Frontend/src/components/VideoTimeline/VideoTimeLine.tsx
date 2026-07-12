import React, { useRef, useState, useCallback } from 'react';
import styles from './VideoTimeline.module.css';
import type { FrameAnalysis } from '../../types/analysis';
import { getVerdictColor } from '../../utils/confidenceUtils';
import { formatTimestamp } from '../../utils/videoUtils';

interface VideoTimelineProps {
  frames: FrameAnalysis[];
  duration: number;
  onSeek?: (timestamp: number) => void;
}

export const VideoTimeline: React.FC<VideoTimelineProps> = ({ frames, duration, onSeek }) => {
  const [hover, setHover] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current || !onSeek) return;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    onSeek(ratio * duration);
  }, [duration, onSeek]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.track} ref={trackRef} onClick={handleClick}>
        <div className={styles.baseline} />
        {frames.map((f, i) => {
          const left = `${(f.timestamp / duration) * 100}%`;
          return (
            <div
              key={i}
              className={styles.marker}
              style={{ left, background: getVerdictColor(f.verdict) }}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              {hover === i && (
                <div className={styles.tooltip}>
                  <span>{formatTimestamp(f.timestamp)}</span>
                  <span>{f.verdict}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.labels}>
        <span>{formatTimestamp(0)}</span>
        <span>{formatTimestamp(duration)}</span>
      </div>
    </div>
  );
};