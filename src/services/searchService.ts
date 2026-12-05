import { API_CONFIG, apiRequest, delay } from './apiClient';
import { SearchMode, SearchResult } from '@/types';
import { useAppStore } from '@/store/useAppStore';

export interface SearchParams {
  query: string;
  mode: SearchMode;
  department?: string;
  collectionId?: string;
  format?: string;
  owner?: string;
  sortBy?: 'relevance' | 'newest';
}

export const searchService = {
  async search(params: SearchParams): Promise<SearchResult[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<SearchResult[]>('/search', {
        method: 'POST',
        body: JSON.stringify(params),
      });
    }

    await delay(260);
    const docs = useAppStore.getState().documents;
    const q = params.query.trim().toLowerCase();
    const terms = q.split(/\s+/).filter((t) => t.length > 1);

    let results: SearchResult[] = docs
      .filter((doc) => {
        if (params.department && params.department !== 'all' && doc.department !== params.department) {
          return false;
        }
        if (params.collectionId && params.collectionId !== 'all' && doc.collectionId !== params.collectionId) {
          return false;
        }
        if (params.format && params.format !== 'all' && doc.format !== params.format) {
          return false;
        }
        if (params.owner && params.owner !== 'all' && doc.uploadedBy !== params.owner) {
          return false;
        }
        return true;
      })
      .map((doc) => {
        const fullText = `${doc.name} ${doc.description} ${doc.summary} ${doc.tags.join(' ')} ${doc.pages
          .map((p) => p.content)
          .join(' ')}`.toLowerCase();

        let score = q ? 0 : 75;
        const matchedTerms: string[] = [];

        if (q) {
          for (const t of terms) {
            if (fullText.includes(t)) {
              score += doc.name.toLowerCase().includes(t) ? 24 : 14;
              matchedTerms.push(t);
            }
          }
          // Semantic mode gives partial conceptual boost across related categories
          if (params.mode === 'semantic' || params.mode === 'hybrid') {
            if (q.includes('time off') || q.includes('vacation') || q.includes('leave')) {
              if (doc.collectionName === 'Human Resources') score += 20;
            }
            if (q.includes('revenue') || q.includes('arr') || q.includes('budget')) {
              if (doc.collectionName === 'Finance') score += 20;
            }
            if (q.includes('outage') || q.includes('vector') || q.includes('rag')) {
              if (doc.collectionName === 'Engineering') score += 20;
            }
          }
        }

        const matchedPage =
          doc.pages.find((p) => terms.some((t) => p.content.toLowerCase().includes(t))) ||
          doc.pages[0];

        return {
          id: `sr-${doc.id}`,
          documentId: doc.id,
          documentName: doc.name,
          format: doc.format,
          snippet: matchedPage?.content || doc.summary,
          matchedTerms,
          relevance: Math.min(99, Math.max(score, 0)),
          pageNumber: matchedPage?.pageNumber || 1,
          category: doc.category,
          department: doc.department,
          collectionName: doc.collectionName,
          owner: doc.uploadedBy,
          uploadDate: doc.uploadDate,
        };
      })
      .filter((r) => !q || r.relevance > 0);

    if (params.sortBy === 'newest') {
      results = results.sort(
        (a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
      );
    } else {
      results = results.sort((a, b) => b.relevance - a.relevance);
    }

    return results;
  },
};
