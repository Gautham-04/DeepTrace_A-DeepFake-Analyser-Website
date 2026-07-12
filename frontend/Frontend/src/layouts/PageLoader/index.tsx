import { motion } from 'framer-motion';
import styles from './PageLoader.module.css';

export function PageLoader() {
  return (
    <div className={styles.wrapper}>
      <motion.div
        className={styles.logoMark}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
      >
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <polygon
            points="24,4 44,14 44,34 24,44 4,34 4,14"
            stroke="var(--color-accent)"
            strokeWidth="1.5"
            fill="none"
          />
          <polygon
            points="24,12 36,18 36,30 24,36 12,30 12,18"
            stroke="var(--color-accent)"
            strokeWidth="1"
            fill="none"
            opacity="0.4"
          />
          <circle cx="24" cy="24" r="4" fill="var(--color-accent)" />
        </svg>
      </motion.div>

      <div className={styles.bars}>
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className={styles.bar}
            animate={{ scaleY: [0.4, 1, 0.4] }}
            transition={{
              duration: 0.9,
              repeat: Infinity,
              delay: i * 0.12,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <motion.p
        className={styles.label}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        DeepTrace
      </motion.p>
    </div>
  );
}