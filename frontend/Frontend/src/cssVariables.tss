export type AccentColor =
  | 'cyan'
  | 'blue'
  | 'purple'
  | 'green'
  | 'orange'
  | 'red'
  | 'pink'
  | 'indigo';

export interface AccentPalette {
  accent: string;
  accentMuted: string;
  accentGlow: string;
}

export const ACCENT_PALETTES: Record<AccentColor, AccentPalette> = {
  cyan: {
    accent: '#06b6d4',
    accentMuted: '#164e63',
    accentGlow: 'rgba(6, 182, 212, 0.35)',
  },
  blue: {
    accent: '#3b82f6',
    accentMuted: '#1e3a5f',
    accentGlow: 'rgba(59, 130, 246, 0.35)',
  },
  purple: {
    accent: '#a855f7',
    accentMuted: '#3b1f6e',
    accentGlow: 'rgba(168, 85, 247, 0.35)',
  },
  green: {
    accent: '#22c55e',
    accentMuted: '#14532d',
    accentGlow: 'rgba(34, 197, 94, 0.35)',
  },
  orange: {
    accent: '#f97316',
    accentMuted: '#7c2d12',
    accentGlow: 'rgba(249, 115, 22, 0.35)',
  },
  red: {
    accent: '#ef4444',
    accentMuted: '#7f1d1d',
    accentGlow: 'rgba(239, 68, 68, 0.35)',
  },
  pink: {
    accent: '#ec4899',
    accentMuted: '#831843',
    accentGlow: 'rgba(236, 72, 153, 0.35)',
  },
  indigo: {
    accent: '#6366f1',
    accentMuted: '#312e81',
    accentGlow: 'rgba(99, 102, 241, 0.35)',
  },
};

export const DARK_BASE_VARIABLES = {
  '--color-bg': '#080c14',
  '--color-bg-secondary': '#0d1117',
  '--color-surface': '#0f1623',
  '--color-surface-raised': '#141c2e',
  '--color-surface-overlay': 'rgba(15, 22, 35, 0.85)',
  '--color-border': 'rgba(255,255,255,0.08)',
  '--color-border-subtle': 'rgba(255,255,255,0.04)',
  '--color-text-primary': '#f0f6ff',
  '--color-text-secondary': '#94a3b8',
  '--color-text-muted': '#475569',
} as const;

export const LIGHT_BASE_VARIABLES = {
  '--color-bg': '#f8fafc',
  '--color-bg-secondary': '#f1f5f9',
  '--color-surface': '#ffffff',
  '--color-surface-raised': '#f8fafc',
  '--color-surface-overlay': 'rgba(255,255,255,0.90)',
  '--color-border': 'rgba(0,0,0,0.08)',
  '--color-border-subtle': 'rgba(0,0,0,0.04)',
  '--color-text-primary': '#0f172a',
  '--color-text-secondary': '#475569',
  '--color-text-muted': '#94a3b8',
} as const;

export function applyThemeVariables(
  mode: 'dark' | 'light',
  accent: AccentColor
): void {
  const root = document.documentElement;
  const base = mode === 'dark' ? DARK_BASE_VARIABLES : LIGHT_BASE_VARIABLES;
  const palette = ACCENT_PALETTES[accent];

  Object.entries(base).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  root.style.setProperty('--color-accent', palette.accent);
  root.style.setProperty('--color-accent-muted', palette.accentMuted);
  root.style.setProperty('--color-accent-glow', palette.accentGlow);

  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}