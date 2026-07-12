import axiosInstance from './axios';

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'down';
  version: string;
  uptime: number;
  services: Record<string, 'up' | 'down'>;
  timestamp: string;
}

export const healthApi = {
  check: (): Promise<HealthStatus> =>
    axiosInstance.get('/api/v1/health').then((r) => r.data),

  ping: (): Promise<{ pong: boolean }> =>
    axiosInstance.get('/api/v1/ping').then((r) => r.data),
};