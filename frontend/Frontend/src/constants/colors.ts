export const COLORS = {
  // Core palette
  primary: '#00F5FF',
  primaryDim: '#00C4CC',
  secondary: '#7B2FBE',
  accent: '#FF3CAC',

  // Backgrounds
  bgDeep: '#020408',
  bgSurface: '#0A0F1E',
  bgCard: '#0D1526',
  bgGlass: 'rgba(13, 21, 38, 0.6)',

  // Text
  textPrimary: '#E8F4F8',
  textSecondary: '#8BA3BC',
  textMuted: '#4A6580',

  // Verdict colors
  authentic: '#00E676',
  manipulated: '#FF1744',
  inconclusive: '#FFB300',

  // Severity
  low: '#00E676',
  medium: '#FFB300',
  high: '#FF6D00',
  critical: '#FF1744',

  // Borders
  borderSubtle: 'rgba(0, 245, 255, 0.1)',
  borderActive: 'rgba(0, 245, 255, 0.4)',
} as const;

export type ColorKey = keyof typeof COLORS;