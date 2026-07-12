import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import styles from './History.module.css';
import { HistoryFilters } from './components/HistoryFilters/HistoryFilters';
import { HistoryCard }    from './components/HistoryCard/HistoryCard';
import { HistoryTable }   from './components/HistoryTable/HistoryTable';
import { Button }         from '@/components/ui/Button';
import { Loader }         from '@/components/ui/Loader';
import { ConfirmModal }   from '@/components/ui/Modal';
import { useHistory }     from '@/hooks/useHistory';
import type { HistoryEntry } from '@/types/history';
import { ROUTES }         from '@/constants/routes';
import { VARIANTS }       from '@/constants/animations';

type ViewMode = 'cards' | 'table';

export default function History() {
  const navigate = useNavigate();
  const {
    entries,
    total,
    loading,
    error,
    filter,
    updateFilter,
    deleteEntry,
    clearAll,
    refetch,
  } = useHistory({ page: 1, limit: 20, sort_by: 'created_at', sort_order: 'desc' });

  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleView = useCallback((entry: HistoryEntry) => {
    navigate(`/dashboard/${entry.analysis_id}`);
  }, [navigate]);

  const handleDeleteRequest = useCallback((id: string) => {
    setPendingDelete(id);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteEntry(pendingDelete);
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  }, [pendingDelete, deleteEntry]);

  const handleClearAll = useCallback(async () => {
    setDeleting(true);
    try {
      await clearAll();
    } finally {
      setDeleting(false);
      setConfirmClearAll(false);
    }
  }, [clearAll]);

  const handleClearFilters = useCallback(() => {
    updateFilter({
      verdict: undefined,
      media_type: undefined,
      from_date: undefined,
      to_date: undefined,
      page: 1,
    });
  }, [updateFilter]);

  const totalPages = Math.ceil(total / (filter.limit ?? 20));
  const currentPage = filter.page ?? 1;

  return (
    <div className={styles.page}>
      {/* Header */}
      <motion.div
        className={styles.header}
        initial="hidden"
        animate="visible"
        variants={VARIANTS.slideUp}
      >
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Analysis History</h1>
          <p className={styles.sub}>
            Browse and manage your past deepfake detection results.
          </p>
        </div>

        <div className={styles.headerActions}>
          {/* View mode toggle */}
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewBtn} ${viewMode === 'cards' ? styles.active : ''}`}
              onClick={() => setViewMode('cards')}
              aria-label="Card view"
              title="Card view"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" fill="none"/>
                <rect x="8" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" fill="none"/>
                <rect x="1" y="8" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" fill="none"/>
                <rect x="8" y="8" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" fill="none"/>
              </svg>
            </button>
            <button
              className={`${styles.viewBtn} ${viewMode === 'table' ? styles.active : ''}`}
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              title="Table view"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 3h12M1 7h12M1 11h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          {entries.length > 0 && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmClearAll(true)}
            >
              Clear All
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => refetch()}
          >
            Refresh
          </Button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={VARIANTS.slideUp}
        transition={{ delay: 0.06 }}
      >
        <HistoryFilters
          filter={filter}
          onChange={updateFilter}
          onClear={handleClearFilters}
          total={total}
        />
      </motion.div>

      {/* Loading */}
      {loading && (
        <div className={styles.loadingState}>
          <Loader variant="bars" size="md" />
          <p className={styles.loadingText}>Loading history…</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>⚠</span>
          <p className={styles.emptyTitle}>Failed to load history</p>
          <p className={styles.emptyDesc}>{error}</p>
          <Button variant="outline" onClick={() => refetch()}>Retry</Button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && entries.length === 0 && (
        <motion.div
          className={styles.emptyState}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <span className={styles.emptyIcon}>🕵️</span>
          <p className={styles.emptyTitle}>No results found</p>
          <p className={styles.emptyDesc}>
            Adjust your filters or run a new analysis to see results here.
          </p>
          <Button variant="primary" onClick={() => navigate(ROUTES.ANALYZE)}>
            Analyze Media
          </Button>
        </motion.div>
      )}

      {/* Content */}
      {!loading && !error && entries.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <AnimatePresence mode="wait">
            {viewMode === 'cards' ? (
              <motion.div
                key="cards"
                className={styles.cardList}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <AnimatePresence>
                  {entries.map((entry, i) => (
                    <HistoryCard
                      key={entry.id}
                      entry={entry}
                      index={i}
                      onView={handleView}
                      onDelete={handleDeleteRequest}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="table"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <HistoryTable
                  entries={entries}
                  onView={handleView}
                  onDelete={handleDeleteRequest}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                className={styles.pageBtn}
                disabled={currentPage <= 1}
                onClick={() => updateFilter({ page: currentPage - 1 })}
                aria-label="Previous page"
              >
                ‹
              </button>

              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const pg = i + 1;
                return (
                  <button
                    key={pg}
                    className={`${styles.pageBtn} ${pg === currentPage ? styles.current : ''}`}
                    onClick={() => updateFilter({ page: pg })}
                    aria-label={`Page ${pg}`}
                    aria-current={pg === currentPage ? 'page' : undefined}
                  >
                    {pg}
                  </button>
                );
              })}

              <button
                className={styles.pageBtn}
                disabled={currentPage >= totalPages}
                onClick={() => updateFilter({ page: currentPage + 1 })}
                aria-label="Next page"
              >
                ›
              </button>

              <span className={styles.pageInfo}>
                Page {currentPage} of {totalPages}
              </span>
            </div>
          )}
        </motion.div>
      )}

      {/* Confirm delete single */}
      <ConfirmModal
        open={!!pendingDelete}
        title="Delete entry"
        message="This analysis record will be permanently removed. This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setPendingDelete(null)}
      />

      {/* Confirm clear all */}
      <ConfirmModal
        open={confirmClearAll}
        title="Clear all history"
        message={`All ${total} analysis record${total !== 1 ? 's' : ''} will be permanently deleted. This cannot be undone.`}
        confirmLabel="Clear all"
        cancelLabel="Cancel"
        destructive
        loading={deleting}
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
}