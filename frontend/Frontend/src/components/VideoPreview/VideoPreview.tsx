import React, { useRef, useState } from 'react';
import styles from './VideoPreview.module.css';

interface VideoPreviewProps {
  src: string;
  onTimeUpdate?: (time: number) => void;
}

export const VideoPreview: React.FC<VideoPreviewProps> = ({ src, onTimeUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) { v.pause(); setPlaying(false); }
    else { v.play(); setPlaying(true); }
  };

  return (
    <div className={styles.wrapper}>
      <video
        ref={videoRef}
        src={src}
        className={styles.video}
        onTimeUpdate={() => { if (videoRef.current) onTimeUpdate?.(videoRef.current.currentTime); }}
        onEnded={() => setPlaying(false)}
        controls
        playsInline
      />
    </div>
  );
};