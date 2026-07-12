import { motion } from 'framer-motion';
import styles from './ColorPicker.module.css';
import type { AccentColor } from '@/theme/cssVariables';
import { ACCENT_PALETTES } from '@/theme/cssVariables';

interface ColorPickerProps {
  value: AccentColor;
  onChange: (color: AccentColor) => void;
}

const ACCENT_OPTIONS: { id: AccentColor; label: string }[] = [
  { id: 'cyan',   label: 'Cyan'   },
  { id: 'blue',   label: 'Blue'   },
  { id: 'purple', label: 'Purple' },
  { id: 'green',  label: 'Green'  },
  { id: 'orange', label: 'Orange' },
  { id: 'red',    label: 'Red'    },
  { id: 'pink',   label: 'Pink'   },
  { id: 'indigo', label: 'Indigo' },
];

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className={styles.grid} role="radiogroup" aria-label="Accent color">
      {ACCENT_OPTIONS.map((opt) => {
        const palette = ACCENT_PALETTES[opt.id];
        const isActive = value === opt.id;

        return (
          <button
            key={opt.id}
            role="radio"
            aria-checked={isActive}
            aria-label={opt.label}
            title={opt.label}
            className={`${styles.swatch} ${isActive ? styles.active : ''}`}
            style={{
              background: palette.accent,
              boxShadow: isActive ? `0 0 0 3px var(--color-bg), 0 0 0 5px ${palette.accent}` : 'none',
            }}
            onClick={() => onChange(opt.id)}
          >
            {isActive && (
              <motion.span
                className={styles.check}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 600, damping: 30 }}
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path
                    d="M1.5 5l2.5 2.5 4.5-4.5"
                    stroke="#fff"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.span>
            )}
          </button>
        );
      })}
    </div>
  );
}