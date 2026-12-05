import { API_CONFIG, apiRequest, delay } from './apiClient';
import { EnterpriseDocument } from '@/types';
import { useAppStore } from '@/store/useAppStore';

export const documentService = {
  async listDocuments(): Promise<EnterpriseDocument[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<EnterpriseDocument[]>('/documents');
    }
    await delay(180);
    return useAppStore.getState().documents;
  },

  async getDocumentById(id: string): Promise<EnterpriseDocument | undefined> {
    if (!API_CONFIG.useMock) {
      return apiRequest<EnterpriseDocument>(`/documents/${id}`);
    }
    await delay(150);
    return useAppStore.getState().documents.find((d) => d.id === id);
  },

  async uploadDocument(formData: FormData, fallbackDoc: EnterpriseDocument): Promise<EnterpriseDocument> {
    if (!API_CONFIG.useMock) {
      const response = await fetch(`${API_CONFIG.baseUrl}/documents/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return (await response.json()) as EnterpriseDocument;
    }
    await delay(300);
    return fallbackDoc;
  },

  async deleteDocument(id: string): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest(`/documents/${id}`, { method: 'DELETE' });
      return;
    }
    await delay(200);
    useAppStore.getState().deleteDocuments([id]);
  },
};
