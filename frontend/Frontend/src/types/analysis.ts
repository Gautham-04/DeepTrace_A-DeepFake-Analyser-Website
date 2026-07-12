export type Verdict = 'authentic' | 'manipulated' | 'inconclusive';
export type MediaType = 'image' | 'video';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  confidence: number;
}

export interface FrameAnalysis {
  frame_index: number;
  timestamp: number;
  confidence: number;
  verdict: Verdict;
  artifacts: string[];
}

export interface ModelPrediction {
  model_name: string;
  confidence: number;
  verdict: Verdict;
  weight: number;
}

export interface AnalysisResult {
  id: string;
  file_id: string;
  file_name: string;
  media_type: MediaType;
  verdict: Verdict;
  confidence: number;
  confidence_score: number;
  predictions: ModelPrediction[];
  bounding_boxes: BoundingBox[];
  frames?: FrameAnalysis[];
  gradcam_url?: string;
  artifacts_detected: string[];
  processing_time_ms: number;
  created_at: string;
  metadata: Record<string, unknown>;
}

export interface AnalysisStatus {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  message?: string;
  created_at: string;
  updated_at: string;
}