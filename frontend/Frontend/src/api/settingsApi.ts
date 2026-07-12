import axiosInstance from './axios';
import type { AppSettings } from '../types/settings';

export const settingsApi = {
  get: (): Promise<AppSettings> =>
    axiosInstance.get('/api/v1/settings').then((r) => r.data),

  update: (settings: Partial<AppSettings>): Promise<AppSettings> =>
    axiosInstance.put('/api/v1/settings', settings).then((r) => r.data),

  reset: (): Promise<AppSettings> =>
    axiosInstance.post('/api/v1/settings/reset').then((r) => r.data),
};