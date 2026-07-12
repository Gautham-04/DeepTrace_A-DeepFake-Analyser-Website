import { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import styles from './Settings.module.css';
import { SettingSection } from './components/SettingSection/SettingSection';
import { SettingRow }     from './components/SettingRow/SettingRow';
import { Toggle }         from './components/Toggle/Toggle';
import { ColorPicker }    from './components/ColorPicker/ColorPicker';
import { SelectInput }    from './components/SelectInput/SelectInput';
import { SliderInput }    from './components/SliderInput/SliderInput';
import { Button }         from '@/components/ui/Button';
import { ConfirmModal }   from '@/components/ui/Modal';
import { useTheme }       from '@/hooks/useTheme';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { settingsApi }    from '@/api/settingsApi';
import { storageService } from '@/services/storageService';
import { LOCAL_STORAGE_KEYS } from '@/utils/constants';
import type { AppSettings, ThemeMode, ConfidenceDisplay } from '@/types/settings';
import type { AccentColor } from '@/theme/cssVariables';
import { VARIANTS } from '@/constants/animations';

/* ─── Default settings ────────────────────────────────────── */
const DEFAULT_SETTINGS: AppSettings = {
  theme:                  'dark',
  language:               'en',
  confidence_display:     'percentage',
  auto_analyze:           true,
  save_history:           true,
  notifications_enabled:  true,
  max_file_size_mb:       100,
  allowed_formats:        ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'],
  api_timeout_ms:         30000,
};

/* ─── Nav sections ─────────────────────────────────────────── */
const NAV_SECTIONS = [
  { id: 'appearance',    label: 'Appearance'    },
  { id: 'analysis',      label: 'Analysis'      },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy',       label: 'Privacy'       },
  { id: 'advanced',      label: 'Advanced'      },
  { id: 'danger',        label: 'Danger Zone'   },
];

/* ─── Option lists ─────────────────────────────────────────── */
const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English'  },
  { value: 'es', label: 'Español'  },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch'  },
  { value: 'ja', label: '日本語'    },
  { value: 'zh', label: '中文'      },
];

const CONFIDENCE_OPTIONS: { value: ConfidenceDisplay; label: string }[] = [
  { value: 'percentage', label: 'Percentage (95%)'         },
  { value: 'score',      label: 'Score (0.95)'             },
  { value: 'both',       label: 'Both (95% · 0.95)'        },
];

const TIMEOUT_OPTIONS = [
  { value: '10000',  label: '10 seconds'  },
  { value: '30000',  label: '30 seconds'  },
  { value: '60000',  label: '1 minute'    },
  { value: '120000', label: '2 minutes'   },
];

/* ─── Theme preview data ──────────────────────────────────── */
const THEME_PREVIEWS: {
  id: ThemeMode;
  label: string;
  bg: string;
  surface: string;
  line1: string;
  line2: string;
  accent: string;
}[] = [
  {
    id:      'dark',
    label:   'Dark',
    bg:      '#080c14',
    surface: '#0f1623',
    line1:   '#1e2d3d',
    line2:   '#141c2e',
    accent:  '#06b6d4',
  },
  {
    id:      'light',
    label:   'Light',
    bg:      '#f8fafc',
    surface: '#ffffff',
    line1:   '#e2e8f0',
    line2:   '#cbd5e1',
    accent:  '#06b6d4',
  },
  {
    id:      'system',
    label:   'System',
    bg:      'linear-gradient(135deg, #080c14 50%, #f8fafc 50%)',
    surface: '#0f1623',
    line1:   '#1e2d3d',
    line2:   '#141c2e',
    accent:  '#06b6d4',
  },
];

export default function Settings() {
  const { theme, setTheme, accent, setAccent } = useTheme();

  /* Persist settings to localStorage */
  const [saved, setSaved, removeSaved] = useLocalStorage<AppSettings>(
    LOCAL_STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS
  );

  /* Local draft — changes here don't apply until saved */
  const [draft, setDraft] = useState<AppSettings>({ ...DEFAULT_SETTINGS, ...saved, theme });
  const [dirty, setDirty]           = useState(false);
  const [saving, setSaving]         = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [activeNav, setActiveNav]   = useState('appearance');
  const [confirmReset, setConfirmReset]     = useState(false);
  const [confirmClearData, setConfirmClearData] = useState(false);
  const [resetting, setResetting]   = useState(false);

  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  /* Mark dirty on any draft change */
  const patch = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }, []);

  /* Live-preview theme changes without saving */
  const handleThemeChange = useCallback((t: ThemeMode) => {
    patch('theme', t);
    setTheme(t);
  }, [patch, setTheme]);

  const handleAccentChange = useCallback((a: AccentColor) => {
    setAccent(a);
    setDirty(true);
  }, [setAccent]);

  /* Save */
  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      setSaved(draft);
      /* Attempt to sync with backend — fail silently if unavailable */
      await settingsApi.update(draft).catch(() => {});
      setDirty(false);
      setShowSavedToast(true);
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setShowSavedToast(false), 2800);
    } finally {
      setSaving(false);
    }
  }, [draft, setSaved]);

  /* Discard */
  const handleDiscard = useCallback(() => {
    setDraft({ ...DEFAULT_SETTINGS, ...saved, theme });
    setTheme(saved.theme);
    setDirty(false);
  }, [saved, theme, setTheme]);

  /* Reset to defaults */
  const handleReset = useCallback(async () => {
    setResetting(true);
    try {
      setDraft(DEFAULT_SETTINGS);
      setSaved(DEFAULT_SETTINGS);
      setTheme(DEFAULT_SETTINGS.theme);
      await settingsApi.reset().catch(() => {});
      setDirty(false);
      setConfirmReset(false);
    } finally {
      setResetting(false);
    }
  }, [setSaved, setTheme]);

  /* Clear all local data */
  const handleClearData = useCallback(() => {
    storageService.clearApp();
    setConfirmClearData(false);
    window.location.reload();
  }, []);

  /* Scroll spy */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: '-30% 0px -65% 0px', threshold: 0 }
    );

    NAV_SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  /* Cleanup toast timer */
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  /* ─── Render ─────────────────────────────────────────────── */
  return (
    <div className={styles.page}>
      {/* Header */}
      <motion.div
        className={styles.header}
        initial="hidden"
        animate="visible"
        variants={VARIANTS.slideUp}
      >
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Settings</h1>
          <p className={styles.sub}>
            Manage your preferences, appearance, and account data.
          </p>
        </div>
      </motion.div>

      <div className={styles.layout}>
        {/* Side navigation */}
        <nav className={styles.sideNav} aria-label="Settings navigation">
          {NAV_SECTIONS.map(({ id, label }) => (
            <button
              key={id}
              className={`${styles.navItem} ${activeNav === id ? styles.navActive : ''}`}
              onClick={() => {
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              <span className={styles.navDot} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>

        {/* Sections */}
        <div className={styles.sections}>

          {/* ── Appearance ── */}
          <SettingSection
            id="appearance"
            title="Appearance"
            description="Customize the look and feel of DeepTrace."
            icon={
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.4" fill="none"/>
                <path d="M9 2v2M9 14v2M2 9h2M14 9h2M4.1 4.1l1.4 1.4M12.5 12.5l1.4 1.4M4.1 13.9l1.4-1.4M12.5 5.5l1.4-1.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            }
          >
            {/* Theme */}
            <SettingRow
              label="Theme"
              description="Choose between dark, light, or follow your system setting."
            >
              <div className={styles.themePreview}>
                {THEME_PREVIEWS.map((t) => (
                  <button
                    key={t.id}
                    className={styles.themeOption}
                    onClick={() => handleThemeChange(t.id)}
                    aria-label={`${t.label} theme`}
                    aria-pressed={draft.theme === t.id}
                  >
                    <div
                      className={`${styles.themePreviewBox} ${draft.theme === t.id ? styles.themeSelected : ''}`}
                      style={{ background: t.bg }}
                    >
                      <div className={styles.themePreviewTop} style={{ background: t.surface }}>
                        {['#ef4444', '#f97316', '#22c55e'].map((c) => (
                          <span key={c} className={styles.themePreviewDot} style={{ background: c }} />
                        ))}
                      </div>
                      <div className={styles.themePreviewContent} style={{ background: t.bg }}>
                        <div className={styles.themePreviewLine} style={{ background: t.accent, width: '70%' }} />
                        <div className={styles.themePreviewLine} style={{ background: t.line1, width: '90%' }} />
                        <div className={styles.themePreviewLine} style={{ background: t.line2, width: '55%' }} />
                      </div>
                    </div>
                    <span className={styles.themeLabel}>{t.label}</span>
                  </button>
                ))}
              </div>
            </SettingRow>

            {/* Accent color */}
            <SettingRow
              label="Accent Color"
              description="Applied to highlights, active states, and interactive elements."
            >
              <ColorPicker value={accent} onChange={handleAccentChange} />
            </SettingRow>

            {/* Language */}
            <SettingRow
              label="Language"
              description="Interface language for labels and messages."
              htmlFor="lang-select"
              last
            >
              <SelectInput
                id="lang-select"
                value={draft.language}
                options={LANGUAGE_OPTIONS}
                onChange={(v) => patch('language', v)}
              />
            </SettingRow>
          </SettingSection>

          {/* ── Analysis ── */}
          <SettingSection
            id="analysis"
            title="Analysis"
            description="Control how files are processed and results are displayed."
            icon={
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.4" fill="none"/>
                <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="1.2" fill="none"/>
                <path d="M9 2v2M9 14v2M2 9h2M14 9h2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            }
          >
            {/* Auto analyze */}
            <SettingRow
              label="Auto-Analyze on Upload"
              description="Start analysis immediately when a file is dropped, without a confirmation step."
              htmlFor="auto-analyze"
            >
              <Toggle
                id="auto-analyze"
                label="Auto-analyze on upload"
                checked={draft.auto_analyze}
                onChange={(v) => patch('auto_analyze', v)}
              />
            </SettingRow>

            {/* Confidence display */}
            <SettingRow
              label="Confidence Display"
              description="How confidence scores are shown throughout the interface."
              htmlFor="conf-display"
            >
              <SelectInput
                id="conf-display"
                value={draft.confidence_display}
                options={CONFIDENCE_OPTIONS}
                onChange={(v) => patch('confidence_display', v as ConfidenceDisplay)}
              />
            </SettingRow>

            {/* Max file size */}
            <SettingRow
              label="Max File Size"
              description="Files larger than this will be rejected at upload time."
              htmlFor="max-file-size"
              last
            >
              <SliderInput
                id="max-file-size"
                value={draft.max_file_size_mb}
                min={10}
                max={500}
                step={10}
                unit=" MB"
                onChange={(v) => patch('max_file_size_mb', v)}
              />
            </SettingRow>
          </SettingSection>

          {/* ── Notifications ── */}
          <SettingSection
            id="notifications"
            title="Notifications"
            description="Control when and how DeepTrace alerts you."
            icon={
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2a5 5 0 00-5 5v3l-1.5 2H15.5L14 10V7a5 5 0 00-5-5z" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinejoin="round"/>
                <path d="M7 14a2 2 0 004 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
            }
          >
            <SettingRow
              label="Enable Notifications"
              description="Show in-app alerts when an analysis completes or fails."
              htmlFor="notif-enabled"
              last
            >
              <Toggle
                id="notif-enabled"
                label="Enable notifications"
                checked={draft.notifications_enabled}
                onChange={(v) => patch('notifications_enabled', v)}
              />
            </SettingRow>
          </SettingSection>

          {/* ── Privacy ── */}
          <SettingSection
            id="privacy"
            title="Privacy"
            description="Control what data is retained locally."
            icon={
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2L3 5v5c0 4 3.5 6.5 6 7.5 2.5-1 6-3.5 6-7.5V5L9 2z" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinejoin="round"/>
                <path d="M6.5 9l1.5 1.5 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            }
          >
            <SettingRow
              label="Save Analysis History"
              description="Store analysis results locally so you can review them later in the History page."
              htmlFor="save-history"
              last
            >
              <Toggle
                id="save-history"
                label="Save analysis history"
                checked={draft.save_history}
                onChange={(v) => patch('save_history', v)}
              />
            </SettingRow>
          </SettingSection>

          {/* ── Advanced ── */}
          <SettingSection
            id="advanced"
            title="Advanced"
            description="Technical settings for API communication and performance."
            icon={
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M2 5h14M2 9h14M2 13h14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                <circle cx="6"  cy="5"  r="1.5" fill="currentColor"/>
                <circle cx="12" cy="9"  r="1.5" fill="currentColor"/>
                <circle cx="8"  cy="13" r="1.5" fill="currentColor"/>
              </svg>
            }
          >
            {/* API timeout */}
            <SettingRow
              label="API Timeout"
              description="Maximum time to wait for a response from the analysis service."
              htmlFor="api-timeout"
              last
            >
              <SelectInput
                id="api-timeout"
                value={String(draft.api_timeout_ms)}
                options={TIMEOUT_OPTIONS}
                onChange={(v) => patch('api_timeout_ms', Number(v))}
              />
            </SettingRow>
          </SettingSection>

          {/* ── Danger Zone ── */}
          <div id="danger" className={styles.dangerCard}>
            <div className={styles.dangerHead}>
              <p className={styles.dangerTitle}>⚠ Danger Zone</p>
            </div>

            <SettingRow
              label="Reset to Defaults"
              description="Restore all settings to their factory defaults. Your history and reports are not affected."
              danger
            >
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmReset(true)}
              >
                Reset settings
              </Button>
            </SettingRow>

            <SettingRow
              label="Clear All Local Data"
              description="Permanently delete all locally stored data including history cache, settings, and tokens. This cannot be undone."
              danger
              last
            >
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmClearData(true)}
              >
                Clear data
              </Button>
            </SettingRow>
          </div>

        </div>
      </div>

      {/* ── Save bar ── */}
      <AnimatePresence>
        {dirty && (
          <motion.div
            className={styles.saveBar}
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          >
            <p className={styles.saveBarText}>
              You have unsaved changes.
            </p>
            <div className={styles.saveBarActions}>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDiscard}
                disabled={saving}
              >
                Discard
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSave}
                loading={saving}
              >
                Save changes
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Saved toast ── */}
      <AnimatePresence>
        {showSavedToast && (
          <motion.div
            className={styles.savedToast}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            aria-live="polite"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M2 7l3.5 3.5L12 3"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Settings saved successfully
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Confirm modals ── */}
      <ConfirmModal
        open={confirmReset}
        title="Reset settings"
        message="All settings will be restored to their defaults. Your history and reports are not affected."
        confirmLabel="Reset"
        cancelLabel="Cancel"
        destructive
        loading={resetting}
        onConfirm={handleReset}
        onCancel={() => setConfirmReset(false)}
      />

      <ConfirmModal
        open={confirmClearData}
        title="Clear all local data"
        message="This will permanently delete all locally stored data including your analysis history cache, saved settings, and access tokens. The page will reload. This action cannot be undone."
        confirmLabel="Clear everything"
        cancelLabel="Cancel"
        destructive
        onConfirm={handleClearData}
        onCancel={() => setConfirmClearData(false)}
      />
    </div>
  );
}