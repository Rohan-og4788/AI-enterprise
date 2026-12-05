import { API_CONFIG, apiRequest, delay } from './apiClient';
import {
  ANALYTICS_TREND_DATA,
  DEPARTMENT_USAGE_DATA,
  DOC_TYPE_DISTRIBUTION,
  MODEL_DISTRIBUTION_DATA,
  POPULAR_SEARCH_QUERIES,
} from '@/mocks/data';

export const analyticsService = {
  async getOverview() {
    if (!API_CONFIG.useMock) {
      return apiRequest('/analytics/overview');
    }
    await delay(180);
    return {
      isSampleData: true,
      trends: ANALYTICS_TREND_DATA,
      docTypes: DOC_TYPE_DISTRIBUTION,
    };
  },

  async getUsage(range: string) {
    if (!API_CONFIG.useMock) {
      return apiRequest(`/analytics/usage?range=${encodeURIComponent(range)}`);
    }
    await delay(220);
    return {
      isSampleData: true,
      range,
      trends: ANALYTICS_TREND_DATA,
      departments: DEPARTMENT_USAGE_DATA,
      models: MODEL_DISTRIBUTION_DATA,
      popularQueries: POPULAR_SEARCH_QUERIES,
    };
  },
};
