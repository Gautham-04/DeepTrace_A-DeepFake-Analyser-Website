import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import styles from './Card.module.css';

export type CardVariant = 'default' | 'glass' | 'raised' | 'accent';

export interface CardProps extends HTMLMotionProps<'div'> {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  hoverable = false,
  children,
  className,
  ...props
}) => (
  <motion.div
    className={[
      styles.card,
      styles[variant],
      styles[`pad_${padding}`],
      hoverable ? styles.hoverable : '',
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ')}
    whileHover={hoverable ? { y: -2, transition: { duration: 0.18 } } : {}}
    {...props}
  >
    {children}
  </motion.div>
);