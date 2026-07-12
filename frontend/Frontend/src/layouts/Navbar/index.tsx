import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Navbar.module.css';
import { useTheme } from '@/hooks/useTheme';
import { ROUTES } from '@/constants/routes';

const ROUTE_LABELS: Record<string, string> = {
  [ROUTES.HOME]:      'Home',
  [ROUTES.ANALYZE]:   'Analyze',
  [ROUTES.HISTORY]:   'History',
  [ROUTES.REPORTS]:   'Reports',
  [ROUTES.KNOWLEDGE]: 'Knowledge Base',
  [ROUTES.SETTINGS]:  'Settings',
  [ROUTES.ABOUT]:     'About',
};

interface NavbarProps {
  onMobileMenuOpen: () => void;
}

export function Navbar({ onMobileMenuOpen }: NavbarProps) {
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const pageTitle = Object.entries(ROUTE_LABELS).find(
    ([path]) =>
      path === ROUTES.HOME
        ? location.pathname === '/'
        : location.pathname.startsWith(path)
  )?.[1] ?? 'DeepTrace';

  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <header className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
      {/* Left — mobile menu + breadcrumb */}
      <div className={styles.left}>
        <button
          className={styles.menuBtn}
          onClick={onMobileMenuOpen}
          aria-label="Open navigation menu"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        <AnimatePresence mode="wait">
          <motion.h1
            key={location.pathname}
            className={styles.pageTitle}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
          >
            {pageTitle}
          </motion.h1>
        </AnimatePresence>
      </div>

      {/* Right — status + theme toggle */}
      <div className={styles.right}>
        {/* API health dot */}
        <div className={styles.healthDot} title="API connected">
          <span className={styles.dot} />
          <span className={styles.healthLabel}>Online</span>
        </div>

        {/* Theme toggle */}
        <button
          className={styles.themeBtn}
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
          <AnimatePresence mode="wait">
            {isDark ? (
              <motion.svg
                key="sun"
                width="18" height="18" viewBox="0 0 18 18" fill="none"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <circle cx="9" cy="9" r="3.5" stroke="currentColor" strokeWidth="1.4" fill="none" />
                <path
                  d="M9 1v2M9 15v2M1 9h2M15 9h2M3.2 3.2l1.4 1.4M13.4 13.4l1.4 1.4M3.2 14.8l1.4-1.4M13.4 4.6l1.4-1.4"
                  stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
                />
              </motion.svg>
            ) : (
              <motion.svg
                key="moon"
                width="18" height="18" viewBox="0 0 18 18" fill="none"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <path
                  d="M15 9.5A6.5 6.5 0 018.5 3a6.5 6.5 0 100 12A6.5 6.5 0 0115 9.5z"
                  stroke="currentColor" strokeWidth="1.4" fill="none"
                  strokeLinecap="round" strokeLinejoin="round"
                />
              </motion.svg>
            )}
          </AnimatePresence>
        </button>
      </div>
    </header>
  );
}