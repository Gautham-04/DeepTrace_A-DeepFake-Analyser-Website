import { useState, useEffect, useCallback } from 'react';
import { historyApi } from '../api/historyApi';
import type { HistoryEntry, HistoryFilter } from '../types/history';

export const useHistory = (initialFilter?: HistoryFilter) => {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<HistoryFilter>(initialFilter ?? { page: 1, limit: 20 });

  const fetch = useCallback(async (f: HistoryFilter = filter) => {
    setLoading(true);
    setError(null);
    try {
      const res = await historyApi.getAll(f);
      setEntries(res.entries);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetch(); }, []);

  const deleteEntry = useCallback(async (id: string) => {
    await historyApi.delete(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setTotal((t) => t - 1);
  }, []);

  const clearAll = useCallback(async () => {
    await historyApi.clearAll();
    setEntries([]);
    setTotal(0);
  }, []);

  const updateFilter = useCallback((f: Partial<HistoryFilter>) => {
    setFilter((prev) => {
      const next = { ...prev, ...f };
      fetch(next);
      return next;
    });
  }, [fetch]);

  return { entries, total, loading, error, filter, updateFilter, deleteEntry, clearAll, refetch: fetch };
};
