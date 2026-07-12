import axios from 'axios';

const BASE = (import.meta.env.VITE_API_URL as string) ?? 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE,
  timeout: 8_000, // short timeout for health checks
  headers: { 'Content-Type': 'application/json' },
});

export type HealthStatus = 'healthy' | 'degraded' | 'down';

export interface ServiceHealth {
  status:    'up' | 'down';
  latency?:  number;
  message?:  string;
}

export interface HealthReport {
  status:    HealthStatus;
  version:   string;
  uptime:    number;
  timestamp: string;
  services:  {
    database?:  ServiceHealth;
    gpu?:       ServiceHealth;
    models?:    ServiceHealth;
    storage?:   ServiceHealth;
    [key: string]: ServiceHealth | undefined;
  };
}

export const healthService = {
  /* Full health report */
  check: async (): Promise<HealthReport> => {
    const { data } = await api.get<HealthReport>('/api/v1/health');
    return data;
  },

  /* Simple ping */
  ping: async (): Promise<boolean> => {
    try {
      await api.get('/api/v1/ping');
      return true;
    } catch {
      return false;
    }
  },

  /* Check if backend is reachable */
  isReachable: async (): Promise<boolean> => {
    try {
      const report = await healthService.check();
      return report.status !== 'down';
    } catch {
      return false;
    }
  },

  /* Get just the backend status string */
  getStatus: async (): Promise<HealthStatus> => {
    try {
      const report = await healthService.check();
      return report.status;
    } catch {
      return 'down';
    }
  },

  /* Check if GPU is available */
  isGpuAvailable: async (): Promise<boolean> => {
    try {
      const report = await healthService.check();
      return report.services.gpu?.status === 'up';
    } catch {
      return false;
    }
  },

  /* Check if models are loaded */
  areModelsLoaded: async (): Promise<boolean> => {
    try {
      const report = await healthService.check();
      return report.services.models?.status === 'up';
    } catch {
      return false;
    }
  },
};