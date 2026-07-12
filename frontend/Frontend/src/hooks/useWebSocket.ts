import { useState, useEffect, useRef, useCallback } from 'react';
import { DeepTraceWebSocket } from '@/api/websocketClient';
import type { AnalysisResult, AnalysisStatus } from '@/types/analysis';

interface UseWebSocketReturn {
  status:     AnalysisStatus | null;
  result:     AnalysisResult | null;
  error:      string | null;
  connected:  boolean;
  disconnect: () => void;
}

export function useWebSocket(
  analysisId: string | null
): UseWebSocketReturn {
  const [status,    setStatus]    = useState<AnalysisStatus | null>(null);
  const [result,    setResult]    = useState<AnalysisResult | null>(null);
  const [error,     setError]     = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  const wsRef = useRef<DeepTraceWebSocket | null>(null);

  const disconnect = useCallback(() => {
    wsRef.current?.disconnect();
    wsRef.current = null;
    setConnected(false);
  }, []);

  useEffect(() => {
    if (!analysisId) return;

    /* Reset state for new analysisId */
    setStatus(null);
    setResult(null);
    setError(null);
    setConnected(false);

    const client = new DeepTraceWebSocket(analysisId, {
      onStatus: (s) => setStatus(s),

      onComplete: (r) => {
        setResult(r);
        setConnected(false);
      },

      onError: (msg) => {
        setError(msg);
        setConnected(false);
      },

      onConnect:    () => setConnected(true),
      onDisconnect: () => setConnected(false),
    });

    wsRef.current = client;
    client.connect();

    return () => {
      client.disconnect();
      wsRef.current = null;
    };
  }, [analysisId]);

  return { status, result, error, connected, disconnect };
}