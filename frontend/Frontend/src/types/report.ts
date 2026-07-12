import type { AnalysisResult } from './analysis';

export interface ReportMeta {
  id: string;
  analysis_id: string;
  file_name: string;
  verdict: string;
  confidence: number;
  created_at: string;
  share_url?: string;
}

export interface Report extends ReportMeta {
  analysis: AnalysisResult;
  summary: string;
  recommendations: string[];
  technical_details: Record<string, unknown>;
  pdf_url?: string;
}