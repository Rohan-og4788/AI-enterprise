import { API_CONFIG, apiRequest, delay } from './apiClient';
import { AppNotification } from '@/types';
import { useAppStore } from '@/store/useAppStore';

export const notificationService = {
  async listNotifications(): Promise<AppNotification[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<AppNotification[]>('/notifications');
    }
    await delay(120);
    return useAppStore.getState().notifications;
  },
};
