import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import styles from './NotFound.module.css';
import { ROUTES } from '../../constants/routes';

const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      <div className={styles.grid} />
      <div className={styles.orb1} />
      <div className={styles.orb2} />
      <div className={styles.scanLine} />

      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      >
        <p className={styles.label}>DeepTrace · Signal Lost</p>

        <motion.h1
          className={styles.code}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
        >
          <span className={styles.glitch}>404</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          <h2 className={styles.title}>Frame not found</h2>
          <p className={styles.desc}>
            The forensic trail ends here. This page doesn't exist or has been
            removed from the analysis pipeline.
          </p>
          <div className={styles.actions}>
            <Link to={ROUTES.HOME} className={styles.primary}>Back to Home</Link>
            <button className={styles.secondary} onClick={() => navigate(-1)}>Go back</button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default NotFound;