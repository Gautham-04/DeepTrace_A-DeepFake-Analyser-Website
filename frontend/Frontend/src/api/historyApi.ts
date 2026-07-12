import axiosInstance from './axios';
import type { HistoryEntry, HistoryFilter } from '../types/history';

export const historyApi = {
  getAll: (filter?: HistoryFilter): Promise<{ entries: HistoryEntry[]; total: number }> =>
    axiosInstance.get('/api/v1/history', { params: filter }).then((r) => r.data),

  getById: (id: string): Promise<HistoryEntry> =>
    axiosInstance.get(`/api/v1/history/${id}`).then((r) => r.data),

  delete: (id: string): Promise<void> =>
    axiosInstance.delete(`/api/v1/history/${id}`).then((r) => r.data),

  clearAll: (): Promise<void> =>
    axiosInstance.delete('/api/v1/history').then((r) => r.data),

  search: (query: string): Promise<HistoryEntry[]> =>
    axiosInstance.get('/api/v1/history/search', { params: { q: query } }).then((r) => r.data),
};