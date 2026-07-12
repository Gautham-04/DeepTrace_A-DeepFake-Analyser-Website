import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import styles from './Home.module.css';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { VARIANTS } from '@/constants/animations';

const STATS = [
  { value: '99.2%', label: 'Detection Accuracy' },
  { value: '12+',   label: 'AI Models' },
  { value: '<2s',   label: 'Analysis Time' },
  { value: '4K',    label: 'Max Resolution' },
];

const FEATURES = [
  {
    name: 'Multi-Model Ensemble',
    desc: 'Runs predictions across twelve specialized neural networks and aggregates confidence scores for a final verdict.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.4" fill="none"/>
        <circle cx="10" cy="3"  r="1.5" fill="currentColor"/>
        <circle cx="10" cy="17" r="1.5" fill="currentColor"/>
        <circle cx="3"  cy="10" r="1.5" fill="currentColor"/>
        <circle cx="17" cy="10" r="1.5" fill="currentColor"/>
        <path d="M10 4.5v4M10 11.5v4M4.5 10h4M11.5 10h4" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    name: 'GradCAM Visualization',
    desc: 'Gradient-weighted class activation maps highlight the exact pixels that triggered the manipulation verdict.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="2" y="2" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.4" fill="none"/>
        <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.2" fill="none" strokeDasharray="2 1.5"/>
        <circle cx="10" cy="10" r="1.5" fill="currentColor"/>
      </svg>
    ),
  },
  {
    name: 'Video Frame Analysis',
    desc: 'Scans every frame of video content for temporal inconsistencies, GAN artifacts, and compression anomalies.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="2" y="5" width="12" height="10" rx="2" stroke="currentColor" strokeWidth="1.4" fill="none"/>
        <path d="M14 8l4-2v8l-4-2V8z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" fill="none"/>
      </svg>
    ),
  },
  {
    name: 'PDF Forensics Report',
    desc: 'Auto-generates a structured report with all findings, confidence scores, and detected artifacts — ready to share.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="4" y="2" width="12" height="16" rx="2" stroke="currentColor" strokeWidth="1.4" fill="none"/>
        <path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    name: 'Audit History',
    desc: 'Every analysis is stored with full metadata, verdict timeline, and report links — searchable and filterable.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.4" fill="none"/>
        <path d="M10 6v4l2.5 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    name: 'Privacy First',
    desc: 'All processing is local to your deployment. No media leaves your infrastructure. Zero third-party data sharing.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 2L4 5v5c0 4 3.5 7 6 8 2.5-1 6-4 6-8V5L10 2z" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinejoin="round"/>
        <path d="M7.5 10l1.5 1.5 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Upload Media',
    desc: 'Drag and drop any image or video. Supports JPEG, PNG, WebP, MP4, WebM up to 100MB.',
  },
  {
    number: '02',
    title: 'AI Analysis',
    desc: 'Multiple neural networks run in parallel, each specialised in a different class of manipulation.',
  },
  {
    number: '03',
    title: 'Review Results',
    desc: 'Examine the verdict, confidence breakdown, GradCAM overlay, and frame-level timeline.',
  },
  {
    number: '04',
    title: 'Export Report',
    desc: 'Download a forensics-grade PDF or share a secure link directly with stakeholders.',
  },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      {/* ── Hero ── */}
      <section className={styles.hero}>
        <div className={styles.heroGrid} aria-hidden="true" />
        <div className={styles.heroGlow} aria-hidden="true" />

        <motion.div
          initial="hidden"
          animate="visible"
          variants={container}
        >
          <motion.div variants={VARIANTS.slideUp} className={styles.heroPill}>
            <span className={styles.heroPillDot} />
            AI-Powered Forensics
          </motion.div>

          <motion.h1 variants={VARIANTS.slideUp} className={styles.heroTitle}>
            Detect manipulated media{' '}
            <span className={styles.heroAccent}>with confidence</span>
          </motion.h1>

          <motion.p variants={VARIANTS.slideUp} className={styles.heroSub}>
            DeepTrace uses an ensemble of twelve neural networks to identify
            deepfakes, GAN-generated images, and video tampering — with
            explainable results.
          </motion.p>

          <motion.div variants={VARIANTS.slideUp} className={styles.heroActions}>
            <Button
              size="lg"
              onClick={() => navigate(ROUTES.ANALYZE)}
              rightIcon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              }
            >
              Analyze Media
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={() => navigate(ROUTES.KNOWLEDGE)}
            >
              Learn how it works
            </Button>
          </motion.div>

          {/* Stats bar */}
          <motion.div variants={VARIANTS.slideUp} className={styles.statsBar}>
            {STATS.map((s) => (
              <div key={s.label} className={styles.statItem}>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── Features ── */}
      <section className={styles.section}>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={container}
        >
          <motion.p variants={VARIANTS.fadeIn} className={styles.sectionLabel}>
            Capabilities
          </motion.p>
          <motion.h2 variants={VARIANTS.slideUp} className={styles.sectionTitle}>
            Everything you need for media forensics
          </motion.h2>
          <motion.p variants={VARIANTS.slideUp} className={styles.sectionDesc}>
            A purpose-built platform combining cutting-edge detection models with
            clear, actionable reporting.
          </motion.p>

          <motion.div variants={container} className={styles.featureGrid}>
            {FEATURES.map((f) => (
              <motion.div
                key={f.name}
                variants={VARIANTS.slideUp}
                className={styles.featureCard}
              >
                <div className={styles.featureIcon}>{f.icon}</div>
                <p className={styles.featureName}>{f.name}</p>
                <p className={styles.featureDesc}>{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── How it works ── */}
      <section className={styles.section} style={{ paddingTop: 0 }}>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={container}
        >
          <motion.p variants={VARIANTS.fadeIn} className={styles.sectionLabel}>
            Process
          </motion.p>
          <motion.h2 variants={VARIANTS.slideUp} className={styles.sectionTitle}>
            From upload to verdict in four steps
          </motion.h2>
          <motion.p variants={VARIANTS.slideUp} className={styles.sectionDesc}>
            Designed for analysts, journalists, and security teams who need
            fast, trustworthy results.
          </motion.p>

          <div className={styles.stepsGrid}>
            {STEPS.map((s, i) => (
              <motion.div
                key={s.number}
                className={styles.step}
                variants={VARIANTS.slideUp}
              >
                <span className={styles.stepNumber}>{s.number}</span>
                <p className={styles.stepTitle}>{s.title}</p>
                <p className={styles.stepDesc}>{s.desc}</p>
                {i < STEPS.length - 1 && (
                  <span className={styles.stepConnector} aria-hidden="true" />
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── CTA ── */}
      <motion.div
        className={styles.cta}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <div className={styles.ctaGlow} aria-hidden="true" />
        <h2 className={styles.ctaTitle}>
          Ready to verify your first file?
        </h2>
        <p className={styles.ctaDesc}>
          Upload any image or video and get a detailed forensics report in
          under two seconds.
        </p>
        <Button
          size="lg"
          onClick={() => navigate(ROUTES.ANALYZE)}
          rightIcon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          }
        >
          Start Analyzing
        </Button>
      </motion.div>
    </div>
  );
}