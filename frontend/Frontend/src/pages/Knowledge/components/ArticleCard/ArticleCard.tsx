import { motion } from 'framer-motion';
import styles from './ArticleCard.module.css';

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: number;
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

interface ArticleCardProps {
  article: Article;
  index: number;
  onSelect: (article: Article) => void;
}

const DIFFICULTY_CONFIG = {
  beginner:     { label: 'Beginner',     color: '#22c55e' },
  intermediate: { label: 'Intermediate', color: '#f97316' },
  advanced:     { label: 'Advanced',     color: '#ef4444' },
};

export function ArticleCard({ article, index, onSelect }: ArticleCardProps) {
  const diff = DIFFICULTY_CONFIG[article.difficulty];

  return (
    <motion.button
      className={styles.card}
      onClick={() => onSelect(article)}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.28 }}
      whileHover={{ y: -2 }}
      aria-label={`Read article: ${article.title}`}
    >
      <div className={styles.top}>
        <div className={styles.meta}>
          <span
            className={styles.difficulty}
            style={{ color: diff.color, borderColor: diff.color, background: `${diff.color}14` }}
          >
            {diff.label}
          </span>
          <span className={styles.readTime}>{article.readTime} min read</span>
        </div>
        <svg
          className={styles.arrow}
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M3 8h10M9 4l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <h3 className={styles.title}>{article.title}</h3>
      <p className={styles.excerpt}>{article.excerpt}</p>

      <div className={styles.tags}>
        {article.tags.slice(0, 3).map((tag) => (
          <span key={tag} className={styles.tag}>
            {tag}
          </span>
        ))}
      </div>
    </motion.button>
  );
}