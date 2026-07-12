import { useState } from 'framer-motion';
import styles from './SliderInput.module.css';

interface SliderInputProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  disabled?: boolean;
  id?: string;
}

export function SliderInput({
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  disabled = false,
  id,
}: SliderInputProps) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className={`${styles.wrapper} ${disabled ? styles.disabled : ''}`}>
      <div className={styles.trackWrap}>
        <div
          className={styles.trackFill}
          style={{ width: `${pct}%` }}
        />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          className={styles.input}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
        />
      </div>
      <span className={styles.val}>
        {value}{unit}
      </span>
    </div>
  );
}