import type { Verdict, MediaType } from './analysis';

export interface HistoryEntry {
  id: string;
  file_name: string;
  file_size: number;
  media_type: MediaType;
  verdict: Verdict;
  confidence: number;
  thumbnail_url?: string;
  created_at: string;
}

export interface HistoryFilter {
  page: number;
  limit: number;
  search?: string;
  verdict?: Verdict;
  media_type?: MediaType;
  from_date?: string;
  to_date?: string;
  sort_by?: 'created_at' | 'confidence' | 'file_name';
  sort_order?: 'asc' | 'desc';
}
