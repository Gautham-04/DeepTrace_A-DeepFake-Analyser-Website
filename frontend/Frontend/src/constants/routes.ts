export const ROUTES = {
  HOME: '/',
  ANALYZE: '/analyze',
  DASHBOARD: '/dashboard/:analysisId',
  HISTORY: '/history',
  REPORTS: '/reports',
  REPORT_DETAIL: '/reports/:reportId',
  KNOWLEDGE: '/knowledge',
  SETTINGS: '/settings',
  ABOUT: '/about',
  NOT_FOUND: '*',
} as const;

export type RouteKey = keyof typeof ROUTES;