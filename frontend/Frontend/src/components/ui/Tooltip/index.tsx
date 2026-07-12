import React, { useState, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import styles from './Tooltip.module.css';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: React.ReactNode;
  placement?: TooltipPlacement;
  delay?: number;
  children: React.ReactElement;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  placement = 'top',
  delay = 400,
  children,
}) => {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const show = () => {
    timerRef.current = setTimeout(() => setVisible(true), delay);
  };
  const hide = () => {
    clearTimeout(timerRef.current);
    setVisible(false);
  };

  const offsetMap: Record<TooltipPlacement, { initial: object; animate: object }> = {
    top:    { initial: { y: 6 },  animate: { y: 0 } },
    bottom: { initial: { y: -6 }, animate: { y: 0 } },
    left:   { initial: { x: 6 },  animate: { x: 0 } },
    right:  { initial: { x: -6 }, animate: { x: 0 } },
  };

  return (
    <div
      className={styles.wrapper}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      <AnimatePresence>
        {visible && (
          <motion.div
            className={`${styles.tooltip} ${styles[placement]}`}
            role="tooltip"
            initial={{ opacity: 0, ...offsetMap[placement].initial }}
            animate={{ opacity: 1, ...offsetMap[placement].animate }}
            exit={{ opacity: 0, ...offsetMap[placement].initial }}
            transition={{ duration: 0.14 }}
          >
            {content}
            <span className={`${styles.arrow} ${styles[`arrow_${placement}`]}`} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};