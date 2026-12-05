import { API_CONFIG, apiRequest, delay } from './apiClient';
import { KnowledgeCollection } from '@/types';
import { useAppStore } from '@/store/useAppStore';

export const collectionService = {
  async listCollections(): Promise<KnowledgeCollection[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<KnowledgeCollection[]>('/collections');
    }
    await delay(150);
    return useAppStore.getState().collections;
  },

  async createCollection(collection: KnowledgeCollection): Promise<KnowledgeCollection> {
    if (!API_CONFIG.useMock) {
      return apiRequest<KnowledgeCollection>('/collections', {
        method: 'POST',
        body: JSON.stringify(collection),
      });
    }
    await delay(200);
    useAppStore.getState().addCollection(collection);
    return collection;
  },
};
