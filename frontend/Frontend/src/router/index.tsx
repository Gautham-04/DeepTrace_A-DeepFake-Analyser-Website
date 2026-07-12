import { lazy, Suspense } from 'react';
import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
} from 'react-router-dom';

/* ── PageLoader — inline to avoid circular imports ── */
function PageLoader() {
  return (
    <div
      style={{
        position:       'fixed',
        inset:          0,
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        gap:            '16px',
        background:     'var(--color-bg, #080c14)',
        zIndex:         9999,
      }}
    >
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <polygon
          points="22,3 41,12 41,32 22,41 3,32 3,12"
          stroke="var(--color-accent, #06b6d4)"
          strokeWidth="1.5"
          fill="none"
        />
        <circle cx="22" cy="22" r="4" fill="var(--color-accent, #06b6d4)" />
      </svg>
      <div
        style={{
          display:    'flex',
          gap:        '5px',
          alignItems: 'center',
          height:     '24px',
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              width:           '3px',
              height:          '100%',
              borderRadius:    '2px',
              background:      'var(--color-accent, #06b6d4)',
              animation:       `dtBars 0.9s ease-in-out ${i * 0.12}s infinite`,
            }}
          />
        ))}
      </div>
      <style>{`
        @keyframes dtBars {
          0%,100% { transform: scaleY(0.35); }
          50%      { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}

/* ── Lazy pages ── */
const MainLayout   = lazy(() =>
  import('../layouts/MainLayout').then((m) => ({ default: m.MainLayout }))
);
const HomePage     = lazy(() => import('../pages/Home'));
const AnalyzePage  = lazy(() => import('../pages/Analyze'));
const DashboardPage = lazy(() => import('../pages/Dashboard'));
const HistoryPage  = lazy(() => import('../pages/History'));
const ReportsPage  = lazy(() => import('../pages/Reports'));
const KnowledgePage = lazy(() => import('../pages/Knowledge'));
const SettingsPage = lazy(() => import('../pages/Settings'));
const AboutPage    = lazy(() => import('../pages/About'));
const NotFoundPage = lazy(() => import('../pages/NotFound'));

/* ── Suspense wrapper ── */
function SuspenseWrapper() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  );
}

/* ── Router ── */
const router = createBrowserRouter([
  {
    element: <SuspenseWrapper />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: '/',           element: <HomePage />     },
          { path: '/analyze',    element: <AnalyzePage />  },
          { path: '/dashboard/:analysisId', element: <DashboardPage /> },
          { path: '/dashboard',  element: <DashboardPage /> },
          { path: '/history',    element: <HistoryPage />  },
          { path: '/reports',    element: <ReportsPage />  },
          { path: '/reports/:reportId', element: <ReportsPage /> },
          { path: '/knowledge',  element: <KnowledgePage /> },
          { path: '/settings',   element: <SettingsPage /> },
          { path: '/about',      element: <AboutPage />    },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}

export { router };