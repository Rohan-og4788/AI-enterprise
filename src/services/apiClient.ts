/**
 * Centralized API Configuration & HTTP Client
 *
 * Clearly separates backend HTTP transport from frontend mock adapters.
 * When VITE_USE_MOCK_API is 'false' and a backend server is running at VITE_API_BASE_URL,
 * service modules dispatch real fetch requests to the configured endpoints.
 */

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  useMock: import.meta.env.VITE_USE_MOCK_API !== 'false',
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_CONFIG.baseUrl}${endpoint}`;
  const response = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new ApiError(errorText || 'API request failed', response.status);
  }

  return (await response.json()) as T;
}

export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
