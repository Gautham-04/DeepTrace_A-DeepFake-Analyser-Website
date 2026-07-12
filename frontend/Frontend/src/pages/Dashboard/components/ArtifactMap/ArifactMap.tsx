import { useRef, useEffect } from 'react';
import styles from './ArtifactMap.module.css';
import type { BoundingBox } from '@/types/analysis';
import { getVerdictColor } from '@/utils/confidenceUtils';

interface ArtifactMapProps {
  imageUrl: string;
  boundingBoxes: BoundingBox[];
  naturalWidth?: number;
  naturalHeight?: number;
}

export function ArtifactMap({
  imageUrl,
  boundingBoxes,
  naturalWidth = 800,
  naturalHeight = 600,
}: ArtifactMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !img.complete) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = img.naturalWidth || naturalWidth;
    canvas.height = img.naturalHeight || naturalHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    boundingBoxes.forEach((box) => {
      const color = getVerdictColor('manipulated');
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;

      ctx.strokeRect(box.x, box.y, box.width, box.height);

      /* Label background */
      ctx.shadowBlur = 0;
      ctx.fillStyle = `${color}CC`;
      const labelText = `${box.label} ${Math.round(box.confidence * 100)}%`;
      const metrics = ctx.measureText(labelText);
      const labelW = metrics.width + 10;
      const labelH = 20;
      ctx.fillRect(box.x, box.y - labelH, labelW, labelH);

      /* Label text */
      ctx.fillStyle = '#080c14';
      ctx.font = 'bold 11px Inter, system-ui, sans-serif';
      ctx.fillText(labelText, box.x + 5, box.y - 5);
    });
  }, [boundingBoxes, naturalWidth, naturalHeight]);

  const handleImageLoad = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    canvas.width  = img.naturalWidth;
    canvas.height = img.naturalHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    boundingBoxes.forEach((box) => {
      const color = getVerdictColor('manipulated');
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.strokeRect(box.x, box.y, box.width, box.height);

      ctx.shadowBlur = 0;
      ctx.fillStyle = `${color}CC`;
      const label = `${box.label} ${Math.round(box.confidence * 100)}%`;
      const lw = ctx.measureText(label).width + 10;
      ctx.fillRect(box.x, box.y - 20, lw, 20);
      ctx.fillStyle = '#080c14';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText(label, box.x + 5, box.y - 5);
    });
  };

  if (!boundingBoxes.length) {
    return (
      <div className={styles.empty}>
        <p>No localized regions detected</p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.frame}>
        <img
          ref={imgRef}
          src={imageUrl}
          alt="Analysis target"
          className={styles.baseImg}
          onLoad={handleImageLoad}
          crossOrigin="anonymous"
        />
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>
      <p className={styles.caption}>
        {boundingBoxes.length} region{boundingBoxes.length !== 1 ? 's' : ''} flagged
      </p>
    </div>
  );
}