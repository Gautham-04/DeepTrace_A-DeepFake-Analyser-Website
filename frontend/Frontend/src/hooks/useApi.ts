import { useState, useCallback, useRef } from 'react';
import type { RequestState } from '../types/api';

interface UseApiResult<T> {
  data: T | null;
  state: RequestState;
  error: string | null;
  execute: (...args: Parameters<() => Promise<T>>) => Promise<T | null>;
  reset: () => void;
}

export function useApi<T>(
  apiCall: (...args: unknown[]) => Promise<T>
): UseApiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [state, setState] = useState<RequestState>('idle');
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef(false);

  const execute = useCallback(
    async (...args: unknown[]): Promise<T | null> => {
      abortRef.current = false;
      setState('loading');
      setError(null);
      try {
        const result = await apiCall(...args);
        if (!abortRef.current) {
          setData(result);
          setState('success');
        }
        return result;
      } catch (err: unknown) {
        if (!abortRef.current) {
          const msg =
            err instanceof Error ? err.message : 'An unexpected error occurred';
          setError(msg);
          setState('error');
        }
        return null;
      }
    },
    [apiCall]
  );


  const reset = useCallback(() => {
    abortRef.current = true;
    setData(null);
    setState('idle');
    setError(null);
  }, []);

  return { data, state, error, execute: execute as UseApiResult<T>['execute'], reset };
}