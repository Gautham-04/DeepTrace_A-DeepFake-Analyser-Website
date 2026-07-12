import axios from 'axios';

const BASE = (import.meta.env.VITE_API_URL as string) ?? 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT ?? 30000),
  headers: { 'Content-Type': 'application/json' },
});

export type Verdict   = 'authentic' | 'manipulated' | 'inconclusive';
export type MediaType = 'image' | 'video';

export interface HistoryEntry {
  id:            string;
  file_name:     string;
  file_size:     number;
  media_type:    MediaType;
  verdict:       Verdict;
  confidence:    number;
  analysis_id:   string;
  report_id?:    string;
  created_at:    string;
  thumbnail_url?: string;
}

export interface HistoryFilter {
  verdict?:    Verdict;
  media_type?: MediaType;
  from_date?:  string;
  to_date?:    string;
  page?:       number;
  limit?:      number;
  sort_by?:    'created_at' | 'confidence' | 'file_name';
  sort_order?: 'asc' | 'desc';
}

export const historyService = {
  /* Fetch paginated history */
  getAll: async (
    filter?: HistoryFilter
  ): Promise<{ entries: HistoryEntry[]; total: number }> => {
    const { data } = await api.get('/api/v1/history', {
      params: filter,
    });
    return data as { entries: HistoryEntry[]; total: number };
  },

  /* Fetch single entry */
  getById: async (id: string): Promise<HistoryEntry> => {
    const { data } = await api.get<HistoryEntry>(`/api/v1/history/${id}`);
    return data;
  },

  /* Search history */
  search: async (query: string): Promise<HistoryEntry[]> => {
    const { data } = await api.get<HistoryEntry[]>(
      '/api/v1/history/search',
      { params: { q: query } }
    );
    return data;
  },

  /* Delete single entry */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/history/${id}`);
  },

  /* Clear all history */
  clearAll: async (): Promise<void> => {
    await api.delete('/api/v1/history');
  },

  /* Export history as CSV blob */
  exportCSV: async (): Promise<Blob> => {
    const { data } = await api.get<Blob>('/api/v1/history/export', {
      responseType: 'blob',
    });
    return data;
  },
};