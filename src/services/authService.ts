import { API_CONFIG, apiRequest, delay } from './apiClient';
import { User } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  companyName: string;
}

export const authService = {
  async login(payload: LoginPayload): Promise<{ user?: User; mock: boolean }> {
    if (!API_CONFIG.useMock) {
      return apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await delay(500);
    return { mock: true };
  },

  async register(payload: RegisterPayload): Promise<{ verificationRequired: boolean; mock: boolean }> {
    if (!API_CONFIG.useMock) {
      return apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await delay(650);
    return { verificationRequired: true, mock: true };
  },

  async logout(): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest('/auth/logout', { method: 'POST' });
      return;
    }
    await delay(200);
  },

  async requestPasswordReset(email: string): Promise<{ sent: boolean }> {
    if (!API_CONFIG.useMock) {
      return apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    }
    await delay(450);
    return { sent: true };
  },

  async verifyOtp(code: string): Promise<{ verified: boolean }> {
    if (!API_CONFIG.useMock) {
      return apiRequest('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
    }
    await delay(450);
    return { verified: code.length === 6 };
  },
};
