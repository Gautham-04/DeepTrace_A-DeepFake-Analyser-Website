import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import styles from './TrustScoreRing.module.css';
import type { Verdict } from '@/types/analysis';
import { getVerdictColor, getVerdictLabel } from '@/utils/confidenceUtils';

interface TrustScoreRingProps {
  confidence: number; // 0–1
  verdict: Verdict;
  size?: number;
  animated?: boolean;
}

export function TrustScoreRing({
  confidence,
  verdict,
  size = 220,
  animated = true,
}: TrustScoreRingProps) {
  const pct = Math.round(confidence * 100);
  const color = getVerdictColor(verdict);
  const label = getVerdictLabel(verdict);

  const cx = size / 2;
  const cy = size / 2;
  const strokeW = 10;
  const r = (size - strokeW * 2 - 8) / 2;
  const circumference = 2 * Math.PI * r;
  const arc = circumference * 0.75; // 270° arc
  const gap = circumference - arc;
  const offset = circumference * 0.75 * (1 - pct / 100);

  /* Animated count-up */
  const [display, setDisplay] = useState(animated ? 0 : pct);
  const rafRef = useRef<number>();
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!animated) return;
    startRef.current = null;
    const duration = 1400;

    const step = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * pct));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [pct, animated]);

  return (
    <div className={styles.wrapper} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={styles.svg}
        aria-label={`Trust score: ${pct}%, verdict: ${label}`}
      >
        {/* Outer decorative ring */}
        <circle
          cx={cx} cy={cy}
          r={r + strokeW + 4}
          stroke={color}
          strokeWidth={1}
          fill="none"
          opacity={0.08}
        />

        {/* Track */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeDasharray={`${arc} ${gap}`}
          strokeDashoffset={0}
          transform={`rotate(135 ${cx} ${cy})`}
        />

        {/* Progress arc */}
        <motion.circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeDasharray={`${arc} ${gap}`}
          initial={{ strokeDashoffset: arc }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: [0.4, 0, 0.2, 1] }}
          transform={`rotate(135 ${cx} ${cy})`}
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />

        {/* Tick marks */}
        {[0, 25, 50, 75, 100].map((tick) => {
          const angle = (135 + (270 * tick) / 100) * (Math.PI / 180);
          const innerR = r - strokeW / 2 - 6;
          const outerR = r + strokeW / 2 + 4;
          return (
            <line
              key={tick}
              x1={cx + innerR * Math.cos(angle)}
              y1={cy + innerR * Math.sin(angle)}
              x2={cx + outerR * Math.cos(angle)}
              y2={cy + outerR * Math.sin(angle)}
              stroke={color}
              strokeWidth={1.5}
              opacity={0.35}
            />
          );
        })}

        {/* Glow dot at tip */}
        {(() => {
          const tipAngle = (135 + 270 * (pct / 100)) * (Math.PI / 180);
          return (
            <motion.circle
              cx={cx + r * Math.cos(tipAngle)}
              cy={cy + r * Math.sin(tipAngle)}
              r={strokeW / 2 + 1}
              fill={color}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              style={{ filter: `drop-shadow(0 0 6px ${color})` }}
            />
          );
        })()}
      </svg>

      {/* Center content */}
      <div className={styles.center}>
        <motion.span
          className={styles.pct}
          style={{ color }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {display}%
        </motion.span>
        <span className={styles.label} style={{ color }}>
          {label}
        </span>
        <span className={styles.sublabel}>confidence</span>
      </div>
    </div>
  );
}