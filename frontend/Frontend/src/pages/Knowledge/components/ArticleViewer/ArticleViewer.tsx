import { motion } from 'framer-motion';
import styles from './ArticleViewer.module.css';
import type { Article } from '../ArticleCard/ArticleCard';

interface ArticleViewerProps {
  article: Article;
  content: string;
  onClose: () => void;
}

export function ArticleViewer({ article, content, onClose }: ArticleViewerProps) {
  return (
    <motion.div
      className={styles.wrapper}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.25 }}
    >
      <div className={styles.toolbar}>
        <button className={styles.backBtn} onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M10 3L5 8l5 5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back to articles
        </button>
        <span className={styles.readTime}>{article.readTime} min read</span>
      </div>

      <div className={styles.header}>
        <div className={styles.tags}>
          {article.tags.map((tag) => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </div>
        <h1 className={styles.title}>{article.title}</h1>
        <p className={styles.excerpt}>{article.excerpt}</p>
      </div>

      <div className={styles.divider} />

      <div
        className={styles.body}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </motion.div>
  );
}