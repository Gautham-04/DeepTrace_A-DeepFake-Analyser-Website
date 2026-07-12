import React from 'react';
import styles from './ThemeSwitcher.module.css';
import { useTheme } from '../../hooks/useTheme';
import type { ThemeMode } from '../../types/settings';

const modes: { value: ThemeMode; icon: string; label: string }[] = [
  { value: 'dark',   icon: '🌙', label: 'Dark'   },
  { value: 'light',  icon: '☀️', label: 'Light'  },
  { value: 'system', icon: '💻', label: 'System' },
];

export const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div className={styles.switcher} role="group" aria-label="Theme selection">
      {modes.map((m) => (
        <button
          key={m.value}
          className={`${styles.option} ${theme === m.value ? styles.active : ''}`}
          onClick={() => setTheme(m.value)}
          aria-pressed={theme === m.value}
          title={m.label}
        >
          <span>{m.icon}</span>
          <span className={styles.modeLabel}>{m.label}</span>
        </button>
      ))}
    </div>
  );
};