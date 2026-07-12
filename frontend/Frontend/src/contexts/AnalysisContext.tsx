import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from 'react';

/* ── Inline types so no external dependency is needed ── */
export type Verdict   = 'authentic' | 'manipulated' | 'inconclusive';
export type MediaType = 'image' | 'video';

export interface BoundingBox {
  x: number; y: number;
  width: number; height: number;
  label: string; confidence: number;
}

export interface FrameAnalysis {
  frame_index: number;
  timestamp:   number;
  confidence:  number;
  verdict:     Verdict;
  artifacts:   string[];
}

export interface ModelPrediction {
  model_name: string;
  confidence: number;
  verdict:    Verdict;
  weight:     number;
}

export interface AnalysisResult {
  id:                  string;
  file_id:             string;
  file_name:           string;
  media_type:          MediaType;
  verdict:             Verdict;
  confidence:          number;
  confidence_score:    number;
  predictions:         ModelPrediction[];
  bounding_boxes:      BoundingBox[];
  frames?:             FrameAnalysis[];
  gradcam_url?:        string;
  artifacts_detected:  string[];
  processing_time_ms:  number;
  created_at:          string;
  metadata:            Record<string, unknown>;
}

export type AnalysisStage =
  | 'idle'
  | 'uploading'
  | 'queued'
  | 'processing'
  | 'complete'
  | 'error';

interface AnalysisContextValue {
  result:        AnalysisResult | null;
  stage:         AnalysisStage;
  error:         string | null;
  analysisId:    string | null;
  gradcamUrl:    string | null;
  setResult:     (r: AnalysisResult | null)  => void;
  setStage:      (s: AnalysisStage)          => void;
  setError:      (e: string | null)          => void;
  setAnalysisId: (id: string | null)         => void;
  setGradcamUrl: (url: string | null)        => void;
  reset:         ()                          => void;
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null);

export function AnalysisProvider({ children }: { children: React.ReactNode }) {
  const [result,     setResult]     = useState<AnalysisResult | null>(null);
  const [stage,      setStage]      = useState<AnalysisStage>('idle');
  const [error,      setError]      = useState<string | null>(null);
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [gradcamUrl, setGradcamUrl] = useState<string | null>(null);

  const reset = useCallback(() => {
    setResult(null);
    setStage('idle');
    setError(null);
    setAnalysisId(null);
    setGradcamUrl(null);
  }, []);

  const value = useMemo<AnalysisContextValue>(
    () => ({
      result, stage, error, analysisId, gradcamUrl,
      setResult, setStage, setError, setAnalysisId, setGradcamUrl,
      reset,
    }),
    [result, stage, error, analysisId, gradcamUrl, reset]
  );

  return (
    <AnalysisContext.Provider value={value}>
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis(): AnalysisContextValue {
  const ctx = useContext(AnalysisContext);
  if (!ctx) throw new Error('useAnalysis must be used within AnalysisProvider');
  return ctx;
}

export { AnalysisContext };