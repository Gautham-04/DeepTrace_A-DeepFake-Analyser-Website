import { motion } from 'framer-motion';
import styles from './About.module.css';
import { VARIANTS } from '@/constants/animations';

const MISSION_CARDS = [
  {
    icon: '🎯',
    title: 'Accuracy First',
    text: 'Every detection decision is backed by an ensemble of models, not a single prediction. We trade speed for reliability where it matters.',
  },
  {
    icon: '🔍',
    title: 'Explainability',
    text: 'A verdict without evidence is opinion. GradCAM maps, artifact lists, and per-model breakdowns make every result auditable.',
  },
  {
    icon: '🔒',
    title: 'Privacy by Design',
    text: 'All processing runs within your deployment boundary. No media is transmitted to third parties. Your files stay yours.',
  },
  {
    icon: '⚡',
    title: 'Production Grade',
    text: 'Built for analysts, journalists, and security teams who need answers in seconds, not minutes — at scale.',
  },
];

const TECH_STACK = [
  { icon: '⚛️', name: 'React 19',       role: 'Frontend framework'   },
  { icon: '🔷', name: 'TypeScript',      role: 'Type safety'          },
  { icon: '🎞', name: 'Framer Motion',   role: 'Animation system'     },
  { icon: '🐍', name: 'FastAPI',         role: 'Backend API'          },
  { icon: '🔥', name: 'PyTorch',         role: 'Model inference'      },
  { icon: '📊', name: 'Recharts',        role: 'Data visualization'   },
  { icon: '🎨', name: 'TailwindCSS',     role: 'Styling system'       },
  { icon: '📦', name: 'Vite',            role: 'Build tooling'        },
];

const MODELS = [
  { name: 'EfficientNet-B7', type: 'CNN',         desc: 'High-resolution image classification, GAN detection',   acc: '97.4%' },
  { name: 'XceptionNet',     type: 'CNN',         desc: 'Facial manipulation via depthwise separable convs',      acc: '96.8%' },
  { name: 'ViT-L/16',        type: 'Transformer', desc: 'Patch-level global consistency analysis',               acc: '95.9%' },
  { name: 'F3-Net',          type: 'Frequency',   desc: 'Frequency-domain artifact detection',                   acc: '96.1%' },
  { name: 'CLIP-forensics',  type: 'Multimodal',  desc: 'Semantic consistency between content and context',      acc: '94.7%' },
  { name: 'MesoInception',   type: 'CNN',         desc: 'Mesoscopic feature extraction for face forgeries',      acc: '95.3%' },
  { name: 'FWA-Net',         type: 'CNN',         desc: 'Face warping artifact detection in high-res content',   acc: '96.5%' },
  { name: 'LipForensics',    type: 'Temporal',    desc: 'Lip sync inconsistency detection in video',             acc: '97.1%' },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

export default function About() {
  return (
    <div className={styles.page}>
      {/* ── Hero ── */}
      <motion.section
        className={styles.hero}
        initial="hidden"
        animate="visible"
        variants={container}
      >
        <div className={styles.heroGlow} aria-hidden="true" />

        <motion.div variants={VARIANTS.scaleIn} className={styles.logoMark}>
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <polygon
              points="18,3 33,10 33,26 18,33 3,26 3,10"
              stroke="var(--color-accent)"
              strokeWidth="1.5"
              fill="none"
            />
            <polygon
              points="18,10 26,14 26,22 18,26 10,22 10,14"
              stroke="var(--color-accent)"
              strokeWidth="1"
              fill="none"
              opacity="0.4"
            />
            <circle cx="18" cy="18" r="3.5" fill="var(--color-accent)" />
          </svg>
        </motion.div>

        <motion.h1 variants={VARIANTS.slideUp} className={styles.heroTitle}>
          DeepTrace{' '}
          <span className={styles.heroAccent}>AI Forensics</span>
        </motion.h1>

        <motion.p variants={VARIANTS.slideUp} className={styles.heroDesc}>
          A production-grade media forensics platform that detects deepfakes,
          GAN-generated images, and video manipulation using an ensemble of twelve
          specialized neural networks — with full explainability built in.
        </motion.p>

        <motion.div variants={VARIANTS.slideUp} className={styles.heroBadges}>
          {['v1.0.0', 'React 19', 'FastAPI', 'PyTorch', 'Open Source'].map((b) => (
            <span key={b} className={styles.heroBadge}>
              {b}
            </span>
          ))}
        </motion.div>
      </motion.section>

      {/* ── Mission ── */}
      <motion.section
        className={styles.section}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        variants={container}
      >
        <motion.p variants={VARIANTS.fadeIn} className={styles.sectionLabel}>Mission</motion.p>
        <motion.h2 variants={VARIANTS.slideUp} className={styles.sectionTitle}>
          Built for trust in a synthetic world
        </motion.h2>
        <motion.p variants={VARIANTS.slideUp} className={styles.sectionDesc}>
          As AI-generated media becomes indistinguishable from real content, the
          tools for verifying authenticity must keep pace. DeepTrace is that tool.
        </motion.p>

        <motion.div variants={container} className={styles.missionGrid}>
          {MISSION_CARDS.map((card) => (
            <motion.div
              key={card.title}
              variants={VARIANTS.slideUp}
              className={styles.missionCard}
            >
              <span className={styles.missionIcon}>{card.icon}</span>
              <p className={styles.missionTitle}>{card.title}</p>
              <p className={styles.missionText}>{card.text}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.section>

      {/* ── Detection models ── */}
      <motion.section
        className={styles.section}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        variants={container}
      >
        <motion.p variants={VARIANTS.fadeIn} className={styles.sectionLabel}>Architecture</motion.p>
        <motion.h2 variants={VARIANTS.slideUp} className={styles.sectionTitle}>
          Ensemble of specialized models
        </motion.h2>
        <motion.p variants={VARIANTS.slideUp} className={styles.sectionDesc}>
          Each model is independently trained on a different manipulation class.
          Ensemble aggregation via weighted voting produces a final verdict more
          reliable than any single model.
        </motion.p>

        <motion.div variants={VARIANTS.slideUp} className={styles.modelTable}>
          <div className={styles.modelHead}>
            <span>Model</span>
            <span>Type</span>
            <span>Specialization</span>
            <span>Accuracy</span>
          </div>
          {MODELS.map((m, i) => (
            <motion.div
              key={m.name}
              className={styles.modelRow}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
            >
              <span className={styles.modelName}>{m.name}</span>
              <span className={styles.modelType}>{m.type}</span>
              <span className={styles.modelDesc}>{m.desc}</span>
              <span className={styles.modelAcc}>{m.acc}</span>
            </motion.div>
          ))}
        </motion.div>
      </motion.section>

      {/* ── Tech stack ── */}
      <motion.section
        className={styles.section}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        variants={container}
      >
        <motion.p variants={VARIANTS.fadeIn} className={styles.sectionLabel}>Technology</motion.p>
        <motion.h2 variants={VARIANTS.slideUp} className={styles.sectionTitle}>
          Built on proven foundations
        </motion.h2>
        <motion.p variants={VARIANTS.slideUp} className={styles.sectionDesc}>
          A modern, type-safe full-stack architecture optimized for performance,
          maintainability, and developer experience.
        </motion.p>

        <motion.div variants={container} className={styles.techGrid}>
          {TECH_STACK.map((t) => (
            <motion.div
              key={t.name}
              variants={VARIANTS.slideUp}
              className={styles.techCard}
            >
              <span className={styles.techIcon}>{t.icon}</span>
              <div className={styles.techInfo}>
                <span className={styles.techName}>{t.name}</span>
                <span className={styles.techRole}>{t.role}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.section>

      {/* ── Version info ── */}
      <motion.section
        className={styles.section}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={VARIANTS.slideUp}
      >
        <div className={styles.metaStrip}>
          {[
            { key: 'Version',      val: '1.0.0'           },
            { key: 'Models',       val: '12 active'       },
            { key: 'Architecture', val: 'React + FastAPI'  },
            { key: 'Inference',    val: 'PyTorch 2.x'     },
            { key: 'License',      val: 'MIT'             },
            { key: 'Status',       val: 'Production ready' },
          ].map(({ key, val }) => (
            <div key={key} className={styles.metaItem}>
              <span className={styles.metaKey}>{key}</span>
              <span className={styles.metaVal}>{val}</span>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}