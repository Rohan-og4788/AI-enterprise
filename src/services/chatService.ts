import { API_CONFIG, apiRequest } from './apiClient';
import {
  ChatConversation,
  ChatMessage,
  ChatResponseLength,
  EnterpriseDocument,
  SourceCitation,
} from '@/types';
import { useAppStore } from '@/store/useAppStore';

export interface SendMessageParams {
  conversationId: string;
  prompt: string;
  collectionId: string | 'all';
  selectedDocumentIds?: string[];
  model: string;
  responseLength: ChatResponseLength;
}

/**
 * Finds relevant documents from the local workspace store for frontend simulation mode.
 * Clearly separated from production POST /chat/message RAG endpoint.
 */
function retrieveMockContext(
  prompt: string,
  documents: EnterpriseDocument[],
  collectionId: string | 'all',
  selectedDocumentIds?: string[]
): { matchedDocs: EnterpriseDocument[]; citations: SourceCitation[] } {
  const tokens = prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  let pool = documents.filter((d) => d.status === 'Indexed');
  if (selectedDocumentIds && selectedDocumentIds.length > 0) {
    pool = pool.filter((d) => selectedDocumentIds.includes(d.id));
  } else if (collectionId !== 'all') {
    pool = pool.filter((d) => d.collectionId === collectionId);
  }

  const scored = pool
    .map((doc) => {
      const haystack = `${doc.name} ${doc.description} ${doc.summary} ${doc.tags.join(' ')} ${doc.pages
        .map((p) => p.content)
        .join(' ')}`.toLowerCase();
      let score = 0;
      for (const token of tokens) {
        if (haystack.includes(token)) score += 10;
        if (doc.name.toLowerCase().includes(token)) score += 12;
      }
      return { doc, score };
    })
    .sort((a, b) => b.score - a.score);

  const top = scored.filter((s) => s.score > 0).slice(0, 3);
  const finalDocs = top.length > 0 ? top.map((s) => s.doc) : pool.slice(0, 2);

  const citations: SourceCitation[] = finalDocs.map((doc, idx) => {
    const bestPage =
      doc.pages.find((p) =>
        tokens.some((t) => p.content.toLowerCase().includes(t))
      ) || doc.pages[0];

    return {
      id: `cit-${Date.now()}-${idx}`,
      documentId: doc.id,
      documentName: doc.name,
      pageNumber: bestPage?.pageNumber || 1,
      snippet: (bestPage?.content || doc.summary).slice(0, 180).replace(/\n+/g, ' ') + '...',
      relevanceScore: Math.max(82, 97 - idx * 4),
    };
  });

  return { matchedDocs: finalDocs, citations };
}

function composeSimulatedResponse(
  prompt: string,
  matchedDocs: EnterpriseDocument[],
  responseLength: ChatResponseLength
): string {
  if (matchedDocs.length === 0) {
    return `No indexed documents matched the current scope for **"${prompt}"**. Try selecting **All Collections** or uploading relevant documents to your workspace.`;
  }

  const primary = matchedDocs[0];
  const secondary = matchedDocs[1];

  if (prompt.toLowerCase().includes('compare') && secondary) {
    return `### Document Comparison: ${primary.name} vs. ${secondary.name}

| Dimension | ${primary.name.slice(0, 28)} | ${secondary.name.slice(0, 28)} |
| :--- | :--- | :--- |
| **Department** | ${primary.department} | ${secondary.department} |
| **Category** | ${primary.category} | ${secondary.category} |
| **Core Focus** | ${primary.summary.slice(0, 95)}... | ${secondary.summary.slice(0, 95)}... |
| **Indexed Chunks** | ${primary.chunkCount} chunks (${primary.pageCount} pages) | ${secondary.chunkCount} chunks (${secondary.pageCount} pages) |

**Key Takeaways:**
- **${primary.name}:** ${primary.keyPoints[0] || primary.summary}
- **${secondary.name}:** ${secondary.keyPoints[0] || secondary.summary}

> *Frontend simulation preview: connect your enterprise RAG backend via \`VITE_API_BASE_URL\` for live model synthesis.*`;
  }

  if (responseLength === 'Concise') {
    return `**Summary from ${primary.name}:**\n\n${primary.summary}\n\n- ${primary.keyPoints[0] || 'Indexed in ' + primary.collectionName}\n\n> *Simulated response using local workspace documents (demo mode).*`;
  }

  const bulletPoints = matchedDocs
    .flatMap((d) => d.keyPoints.slice(0, responseLength === 'Detailed' ? 4 : 2))
    .map((pt) => `- ${pt}`)
    .join('\n');

  const excerpt =
    responseLength === 'Detailed' && primary.pages[0]
      ? `\n\n### Relevant Excerpt (Page ${primary.pages[0].pageNumber})\n\`\`\`text\n${primary.pages[0].content}\n\`\`\``
      : '';

  return `Based on your organization's indexed documents (**${matchedDocs
    .map((d) => d.name)
    .join('**, **')}**):

### Key Findings
${bulletPoints}

### Synthesis
${primary.summary}${secondary ? ` Additionally, **${secondary.name}** notes: ${secondary.summary}` : ''}${excerpt}

> *Frontend simulation mode: responses are synthesized locally from your workspace sample documents until connected to \`POST /chat/message\`.*`;
}

export const chatService = {
  async getConversations(): Promise<ChatConversation[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<ChatConversation[]>('/chat/conversations');
    }
    return useAppStore.getState().conversations;
  },

  async getConversationById(id: string): Promise<ChatConversation | undefined> {
    if (!API_CONFIG.useMock) {
      return apiRequest<ChatConversation>(`/chat/conversations/${id}`);
    }
    return useAppStore.getState().conversations.find((c) => c.id === id);
  },

  async sendMessage(params: SendMessageParams): Promise<{
    fullText: string;
    citations: SourceCitation[];
    followUpSuggestions: string[];
  }> {
    if (!API_CONFIG.useMock) {
      const res = await apiRequest<ChatMessage>('/chat/message', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      return {
        fullText: res.content,
        citations: res.citations || [],
        followUpSuggestions: res.followUpSuggestions || [],
      };
    }

    const docs = useAppStore.getState().documents;
    const { matchedDocs, citations } = retrieveMockContext(
      params.prompt,
      docs,
      params.collectionId,
      params.selectedDocumentIds
    );
    const fullText = composeSimulatedResponse(params.prompt, matchedDocs, params.responseLength);
    const followUpSuggestions = matchedDocs[0]
      ? [
          `Summarize the key action items in ${matchedDocs[0].name}`,
          `Who owns ${matchedDocs[0].collectionName} policies and approvals?`,
        ]
      : ['Summarize all indexed company documents'];

    return { fullText, citations, followUpSuggestions };
  },
};
