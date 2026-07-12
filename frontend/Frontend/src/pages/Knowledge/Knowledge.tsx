import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import styles from './Knowledge.module.css';
import { CategoryNav } from './components/CategoryNav/CategoryNav';
import { ArticleCard } from './components/ArticleCard/ArticleCard';
import { ArticleViewer } from './components/ArticleViewer/ArticleViewer';
import type { Article } from './components/ArticleCard/ArticleCard';
import type { Category } from './components/CategoryNav/CategoryNav';
import { VARIANTS } from '@/constants/animations';

/* ── Static knowledge base ── */
const ARTICLES: Article[] = [
  {
    id: 'what-is-deepfake',
    title: 'What is a Deepfake?',
    excerpt: 'A comprehensive introduction to AI-generated synthetic media — how it works, why it matters, and where the technology is heading.',
    category: 'fundamentals',
    readTime: 5,
    difficulty: 'beginner',
    tags: ['Deepfake', 'GANs', 'Synthetic Media'],
  },
  {
    id: 'how-detection-works',
    title: 'How Deepfake Detection Works',
    excerpt: 'An overview of the neural network architectures and signal-processing techniques DeepTrace uses to identify manipulated content.',
    category: 'fundamentals',
    readTime: 8,
    difficulty: 'intermediate',
    tags: ['Detection', 'Neural Networks', 'EfficientNet'],
  },
  {
    id: 'gradcam-explained',
    title: 'Understanding GradCAM Visualizations',
    excerpt: 'Learn how Gradient-weighted Class Activation Mapping reveals which parts of an image drove the model\'s decision.',
    category: 'techniques',
    readTime: 6,
    difficulty: 'intermediate',
    tags: ['GradCAM', 'Explainability', 'XAI'],
  },
  {
    id: 'gan-artifacts',
    title: 'Recognizing GAN Artifacts',
    excerpt: 'Visual and statistical signatures that betray GAN-generated images — from texture inconsistencies to frequency-domain anomalies.',
    category: 'techniques',
    readTime: 7,
    difficulty: 'intermediate',
    tags: ['GANs', 'Artifacts', 'Forensics'],
  },
  {
    id: 'face-swap-detection',
    title: 'Face Swap Detection Methods',
    excerpt: 'How models detect face-swap deepfakes using blending boundary analysis, facial landmark consistency, and temporal coherence.',
    category: 'techniques',
    readTime: 9,
    difficulty: 'advanced',
    tags: ['Face Swap', 'Landmarks', 'Temporal Analysis'],
  },
  {
    id: 'video-analysis',
    title: 'Frame-by-Frame Video Analysis',
    excerpt: 'Why analyzing video requires a different approach to images — temporal consistency, compression artifacts, and inter-frame anomalies.',
    category: 'techniques',
    readTime: 7,
    difficulty: 'intermediate',
    tags: ['Video', 'Temporal', 'Compression'],
  },
  {
    id: 'reading-confidence',
    title: 'Interpreting Confidence Scores',
    excerpt: 'What the confidence percentage really means, how to account for model uncertainty, and when to escalate for human review.',
    category: 'using-deeptrace',
    readTime: 4,
    difficulty: 'beginner',
    tags: ['Confidence', 'Interpretation', 'Workflow'],
  },
  {
    id: 'reading-reports',
    title: 'Reading a DeepTrace Report',
    excerpt: 'A field-by-field walkthrough of the forensics report — verdict, model breakdown, bounding boxes, GradCAM overlay, and recommendations.',
    category: 'using-deeptrace',
    readTime: 5,
    difficulty: 'beginner',
    tags: ['Reports', 'Workflow', 'Output'],
  },
  {
    id: 'ensemble-models',
    title: 'How the Model Ensemble Works',
    excerpt: 'DeepTrace runs twelve specialized models in parallel and aggregates their predictions using a weighted voting scheme.',
    category: 'using-deeptrace',
    readTime: 6,
    difficulty: 'intermediate',
    tags: ['Ensemble', 'Architecture', 'Models'],
  },
  {
    id: 'legal-admissibility',
    title: 'Forensic Reports & Legal Admissibility',
    excerpt: 'Guidance on using DeepTrace reports in legal and journalistic contexts — chain of custody, limitations, and expert testimony.',
    category: 'use-cases',
    readTime: 8,
    difficulty: 'advanced',
    tags: ['Legal', 'Forensics', 'Journalism'],
  },
  {
    id: 'misinformation',
    title: 'Deepfakes & Misinformation',
    excerpt: 'The role synthetic media plays in the modern information ecosystem, and how detection tools fit into a broader verification workflow.',
    category: 'use-cases',
    readTime: 6,
    difficulty: 'beginner',
    tags: ['Misinformation', 'Media', 'Verification'],
  },
  {
    id: 'api-integration',
    title: 'Integrating with the DeepTrace API',
    excerpt: 'A developer guide to the REST API — authentication, upload endpoints, polling for results, and webhook callbacks.',
    category: 'developers',
    readTime: 10,
    difficulty: 'advanced',
    tags: ['API', 'REST', 'Integration'],
  },
];

const ARTICLE_CONTENT: Record<string, string> = {
  'what-is-deepfake': `
    <h2>What is a Deepfake?</h2>
    <p>A <strong>deepfake</strong> is synthetic media — an image, video, or audio clip — where a person's likeness has been digitally replaced or fabricated using artificial intelligence. The term combines "deep learning" with "fake."</p>
    <h2>How Are They Created?</h2>
    <p>Most deepfakes are generated using <strong>Generative Adversarial Networks (GANs)</strong>, a class of neural network architecture introduced by Ian Goodfellow in 2014. A GAN consists of two competing networks:</p>
    <ul>
      <li><strong>Generator:</strong> Attempts to create realistic fake content.</li>
      <li><strong>Discriminator:</strong> Attempts to identify whether content is real or generated.</li>
    </ul>
    <p>Through adversarial training, both networks improve over thousands of iterations until the generator can produce images indistinguishable to the human eye.</p>
    <h2>Why Does It Matter?</h2>
    <p>Deepfakes pose significant risks to personal reputation, political discourse, and journalistic integrity. Detection tools like DeepTrace are essential for maintaining trust in digital media.</p>
    <blockquote>As synthetic media becomes more sophisticated, detection must evolve in parallel — not as a reactive measure, but as a proactive standard.</blockquote>
  `,
  'how-detection-works': `
    <h2>The Detection Pipeline</h2>
    <p>DeepTrace uses an <strong>ensemble of twelve neural networks</strong>, each trained to identify different classes of manipulation. This approach is more robust than any single model because different architectures catch different artifacts.</p>
    <h2>Key Architectures</h2>
    <ul>
      <li><strong>EfficientNet-B7:</strong> Optimized for image classification at high resolution.</li>
      <li><strong>XceptionNet:</strong> Specialized in detecting facial manipulations via depthwise separable convolutions.</li>
      <li><strong>Vision Transformer (ViT-L/16):</strong> Analyses global patch relationships, catching semantic inconsistencies.</li>
      <li><strong>F3-Net:</strong> Operates in the frequency domain to detect compression artifacts invisible in the spatial domain.</li>
    </ul>
    <h2>Confidence Aggregation</h2>
    <p>Each model produces a confidence score and verdict. DeepTrace aggregates these using a weighted voting scheme, where model weights are calibrated on a held-out forensics benchmark dataset.</p>
  `,
};

const CATEGORIES: Category[] = [
  { id: 'all',             label: 'All Articles',     icon: '📚', count: ARTICLES.length },
  { id: 'fundamentals',    label: 'Fundamentals',     icon: '🧠', count: ARTICLES.filter(a => a.category === 'fundamentals').length },
  { id: 'techniques',      label: 'Techniques',       icon: '🔬', count: ARTICLES.filter(a => a.category === 'techniques').length },
  { id: 'using-deeptrace', label: 'Using DeepTrace',  icon: '🛠', count: ARTICLES.filter(a => a.category === 'using-deeptrace').length },
  { id: 'use-cases',       label: 'Use Cases',        icon: '⚖️', count: ARTICLES.filter(a => a.category === 'use-cases').length },
  { id: 'developers',      label: 'Developers',       icon: '💻', count: ARTICLES.filter(a => a.category === 'developers').length },
];

export default function Knowledge() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  const filtered = useMemo(() => {
    return ARTICLES.filter((a) => {
      const matchesCat = activeCategory === 'all' || a.category === activeCategory;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [activeCategory, search]);

  const articleContent = selectedArticle
    ? (ARTICLE_CONTENT[selectedArticle.id] ?? `<p>${selectedArticle.excerpt}</p><p>Full content coming soon.</p>`)
    : '';

  return (
    <div className={styles.page}>
      {/* Hero */}
      <motion.div
        className={styles.hero}
        initial="hidden"
        animate="visible"
        variants={VARIANTS.slideUp}
      >
        <h1 className={styles.title}>Knowledge Base</h1>
        <p className={styles.sub}>
          Everything you need to understand deepfake detection, interpret results,
          and use DeepTrace effectively.
        </p>
      </motion.div>

      {/* Search */}
      {!selectedArticle && (
        <motion.div
          className={styles.searchBar}
          initial="hidden"
          animate="visible"
          variants={VARIANTS.slideUp}
          transition={{ delay: 0.06 }}
        >
          <svg
            className={styles.searchIcon}
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
          >
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            placeholder="Search articles, techniques, concepts…"
            className={styles.searchInput}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search knowledge base"
          />
        </motion.div>
      )}

      {/* Layout */}
      <AnimatePresence mode="wait">
        {selectedArticle ? (
          <motion.div
            key="viewer"
            className={styles.viewerLayout}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className={styles.sidebar}>
              <div className={styles.sideSection}>
                <p className={styles.sideLabel}>Categories</p>
                <CategoryNav
                  categories={CATEGORIES}
                  active={activeCategory}
                  onChange={(id) => {
                    setActiveCategory(id);
                    setSelectedArticle(null);
                  }}
                />
              </div>
            </div>
            <ArticleViewer
              article={selectedArticle}
              content={articleContent}
              onClose={() => setSelectedArticle(null)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            className={styles.layout}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Sidebar */}
            <div className={styles.sidebar}>
              <div className={styles.sideSection}>
                <p className={styles.sideLabel}>Categories</p>
                <CategoryNav
                  categories={CATEGORIES}
                  active={activeCategory}
                  onChange={setActiveCategory}
                />
              </div>
            </div>

            {/* Articles */}
            <div className={styles.content}>
              <div className={styles.contentHeader}>
                <h2 className={styles.contentTitle}>
                  {CATEGORIES.find((c) => c.id === activeCategory)?.label ?? 'All Articles'}
                </h2>
                <span className={styles.contentCount}>
                  {filtered.length} article{filtered.length !== 1 ? 's' : ''}
                </span>
              </div>

              {filtered.length === 0 ? (
                <div className={styles.emptyState}>
                  <span className={styles.emptyIcon}>🔍</span>
                  <p className={styles.emptyTitle}>No articles found</p>
                  <p className={styles.emptyDesc}>
                    Try a different search term or browse by category.
                  </p>
                </div>
              ) : (
                <div className={styles.articleGrid}>
                  {filtered.map((article, i) => (
                    <ArticleCard
                      key={article.id}
                      article={article}
                      index={i}
                      onSelect={setSelectedArticle}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}