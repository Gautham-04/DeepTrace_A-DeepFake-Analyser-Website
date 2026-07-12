import React from 'react';
import { motion } from 'framer-motion';
import styles from './StatisticsCards.module.css';
import { AnimatedCounter } from '../AnimatedCounter';

interface Stat {
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  color?: string;
}

interface StatisticsCardsProps {
  stats: Stat[];
}

export const StatisticsCards: React.FC<StatisticsCardsProps> = ({ stats }) => (
  <div className={styles.grid}>
    {stats.map((s, i) => (
      <motion.div
        key={s.label}
        className={styles.card}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.07, duration: 0.35 }}
      >
        <AnimatedCounter
          value={s.value}
          suffix={s.suffix}
          prefix={s.prefix}
          decimals={s.decimals}
          className={styles.value}
        />
        <p className={styles.label}>{s.label}</p>
        {s.color && <div className={styles.accent} style={{ background: s.color }} />}
      </motion.div>
    ))}
  </div>
);