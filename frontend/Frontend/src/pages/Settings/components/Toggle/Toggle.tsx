import { motion } from 'framer-motion';
import styles from './Toggle.module.css';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  label?: string;
}

export function Toggle({ checked, onChange, disabled = false, id, label }: ToggleProps) {
  const toggleId = id ?? `toggle-${Math.random().toString(36).slice(2, 7)}`;

  return (
    <div className={styles.wrapper}>
      <button
        id={toggleId}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        className={`${styles.track} ${checked ? styles.on : styles.off} ${disabled ? styles.disabled : ''}`}
        onClick={() => onChange(!checked)}
      >
        <motion.span
          className={styles.thumb}
          layout
          transition={{ type: 'spring', stiffness: 700, damping: 40 }}
        />
      </button>
    </div>
  );
}