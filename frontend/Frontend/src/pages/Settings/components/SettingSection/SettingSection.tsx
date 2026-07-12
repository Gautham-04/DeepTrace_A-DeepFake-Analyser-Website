import React from 'react';
import { motion } from 'framer-motion';
import styles from './SettingSection.module.css';
import { VARIANTS } from '@/constants/animations';

interface SettingSectionProps {
  id: string;
  title: string;
  description?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

export function SettingSection({
  id,
  title,
  description,
  icon,
  children,
}: SettingSectionProps) {
  return (
    <motion.section
      id={id}
      className={styles.section}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      variants={VARIANTS.slideUp}
    >
      <div className={styles.head}>
        <div className={styles.iconWrap}>{icon}</div>
        <div className={styles.headText}>
          <h2 className={styles.title}>{title}</h2>
          {description && (
            <p className={styles.description}>{description}</p>
          )}
        </div>
      </div>
      <div className={styles.body}>{children}</div>
    </motion.section>
  );
}