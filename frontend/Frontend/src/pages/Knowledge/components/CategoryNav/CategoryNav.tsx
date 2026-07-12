import { motion } from 'framer-motion';
import styles from './CategoryNav.module.css';

export interface Category {
  id: string;
  label: string;
  icon: string;
  count: number;
}

interface CategoryNavProps {
  categories: Category[];
  active: string;
  onChange: (id: string) => void;
}

export function CategoryNav({ categories, active, onChange }: CategoryNavProps) {
  return (
    <nav className={styles.nav} aria-label="Knowledge categories">
      {categories.map((cat) => (
        <button
          key={cat.id}
          className={`${styles.item} ${active === cat.id ? styles.active : ''}`}
          onClick={() => onChange(cat.id)}
          aria-current={active === cat.id ? 'page' : undefined}
        >
          {active === cat.id && (
            <motion.div
              className={styles.activePill}
              layoutId="knowledge-cat-active"
              transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            />
          )}
          <span className={styles.icon}>{cat.icon}</span>
          <span className={styles.label}>{cat.label}</span>
          <span className={styles.count}>{cat.count}</span>
        </button>
      ))}
    </nav>
  );
}