import { useState, useEffect, useRef, useCallback } from 'react';
import { healthApi } from '@/api/healthApi';

type HealthState = 'healthy' | 'degraded' | 'down' | 'unknown';

interface UseHealthCheckReturn {
  status:      HealthState;
  checking:    boolean;
  lastChecked: Date | null;
  recheck:     () => void;
}

const POLL_INTERVAL_MS = 30_000;

export function useHealthCheck(): UseHealthCheckReturn {
  const [status,      setStatus]      = useState<HealthState>('unknown');
  const [checking,    setChecking]    = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mountedRef  = useRef(true);

  const check = useCallback(async () => {
    if (!mountedRef.current) return;

    setChecking(true);

    try {
      const health = await healthApi.check();

      if (!mountedRef.current) return;

      setStatus(health.status);
      setLastChecked(new Date());
    } catch {
      if (!mountedRef.current) return;
      setStatus('down');
      setLastChecked(new Date());
    } finally {
      if (mountedRef.current) setChecking(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    /* Initial check */
    check();

    /* Poll every 30 seconds */
    intervalRef.current = setInterval(check, POLL_INTERVAL_MS);

    return () => {
      mountedRef.current = false;
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [check]);

  return { status, checking, lastChecked, recheck: check };
}