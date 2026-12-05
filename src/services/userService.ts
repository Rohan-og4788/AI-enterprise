import { API_CONFIG, apiRequest, delay } from './apiClient';
import { User, UserRole } from '@/types';
import { useAppStore } from '@/store/useAppStore';

export const userService = {
  async listUsers(): Promise<User[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<User[]>('/users');
    }
    await delay(150);
    return useAppStore.getState().users;
  },

  async inviteUser(payload: {
    name: string;
    email: string;
    role: UserRole;
    department: string;
  }): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest('/users/invite', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return;
    }
    await delay(250);
    useAppStore.getState().inviteUser(payload);
  },
};
