export const ANIMATION_DURATION = {
  instant: 0.1,
  fast: 0.2,
  normal: 0.35,
  slow: 0.6,
  xslow: 1.0,
} as const;

export const EASING = {
  smooth: [0.4, 0, 0.2, 1] as const,
  spring: [0.34, 1.56, 0.64, 1] as const,
  sharp: [0.4, 0, 0.6, 1] as const,
  decelerate: [0, 0, 0.2, 1] as const,
} as const;

export const VARIANTS = {
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: ANIMATION_DURATION.normal } },
  },
  slideUp: {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: ANIMATION_DURATION.normal, ease: EASING.smooth } },
  },
  slideDown: {
    hidden: { opacity: 0, y: -24 },
    visible: { opacity: 1, y: 0, transition: { duration: ANIMATION_DURATION.normal, ease: EASING.smooth } },
  },
  scaleIn: {
    hidden: { opacity: 0, scale: 0.92 },
    visible: { opacity: 1, scale: 1, transition: { duration: ANIMATION_DURATION.normal, ease: EASING.spring } },
  },
  staggerContainer: {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
  },
} as const;