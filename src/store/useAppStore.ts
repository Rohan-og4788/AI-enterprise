import { create } from 'zustand';
import {
  ActiveSession,
  ActivityEvent,
  AppNotification,
  AuditLogEntry,
  ChatConversation,
  ChatMessage,
  ChatResponseLength,
  EnterpriseDocument,
  IntegrationItem,
  KnowledgeCollection,
  KnowledgeFolder,
  PermissionKey,
  SharedDocumentItem,
  SupportTicket,
  User,
  UserRole,
} from '@/types';
import {
  DEFAULT_ROLE_PERMISSIONS,
  SAMPLE_ACTIVITIES,
  SAMPLE_AUDIT_LOGS,
  SAMPLE_COLLECTIONS,
  SAMPLE_CONVERSATIONS,
  SAMPLE_DOCUMENTS,
  SAMPLE_FOLDERS,
  SAMPLE_INTEGRATIONS,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_SESSIONS,
  SAMPLE_SHARED_DOCUMENTS,
  SAMPLE_SUPPORT_TICKETS,
  SAMPLE_USERS,
} from '@/mocks/data';

export type ThemeMode = 'dark' | 'light';

export interface AIConfigState {
  defaultModel: string;
  responseLength: ChatResponseLength;
  retrievalTopK: number;
  hybridSearchWeight: number;
  defaultCollectionId: string | 'all';
  temperature: number;
}

export interface UserPreferencesState {
  language: string;
  timezone: string;
  defaultLandingPage: string;
  emailDigest: boolean;
  processingAlerts: boolean;
  securityAlerts: boolean;
  aiInsights: boolean;
}

interface AppState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  globalSearchOpen: boolean;

  documents: EnterpriseDocument[];
  collections: KnowledgeCollection[];
  folders: KnowledgeFolder[];
  conversations: ChatConversation[];
  activeConversationId: string;
  users: User[];
  sharedDocuments: SharedDocumentItem[];
  activities: ActivityEvent[];
  auditLogs: AuditLogEntry[];
  sessions: ActiveSession[];
  notifications: AppNotification[];
  supportTickets: SupportTicket[];
  integrations: IntegrationItem[];
  rolePermissions: Record<UserRole, Record<PermissionKey, boolean>>;
  recentSearches: string[];
  savedSearches: string[];
  aiConfig: AIConfigState;
  preferences: UserPreferencesState;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setGlobalSearchOpen: (open: boolean) => void;

  // Documents
  addDocument: (doc: EnterpriseDocument) => void;
  updateDocument: (id: string, updates: Partial<EnterpriseDocument>) => void;
  deleteDocuments: (ids: string[]) => void;
  moveDocuments: (ids: string[], collectionId: string, collectionName: string) => void;
  incrementDocumentViews: (id: string) => void;

  // Collections & Folders
  addCollection: (col: KnowledgeCollection) => void;
  updateCollection: (id: string, updates: Partial<KnowledgeCollection>) => void;
  deleteCollection: (id: string) => void;
  addFolder: (folder: KnowledgeFolder) => void;

  // Chat
  setActiveConversationId: (id: string) => void;
  createConversation: (collectionId?: string | 'all', model?: string) => string;
  updateConversation: (id: string, updates: Partial<ChatConversation>) => void;
  deleteConversation: (id: string) => void;
  clearConversationMessages: (id: string) => void;
  appendChatMessage: (conversationId: string, message: ChatMessage) => void;
  updateChatMessage: (
    conversationId: string,
    messageId: string,
    updates: Partial<ChatMessage>
  ) => void;
  replaceConversationMessagesAfter: (
    conversationId: string,
    messageId: string,
    newMessages: ChatMessage[]
  ) => void;

  // Team & Permissions
  inviteUser: (payload: { name: string; email: string; role: UserRole; department: string }) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  removeUser: (id: string) => void;
  toggleRolePermission: (role: UserRole, perm: PermissionKey) => void;
  revokeSharedDocument: (id: string) => void;

  // Search
  addRecentSearch: (query: string) => void;
  toggleSavedSearch: (query: string) => void;

  // Security, Notifications, Settings, Support
  revokeSession: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  toggleIntegration: (id: string) => void;
  updateAIConfig: (updates: Partial<AIConfigState>) => void;
  updatePreferences: (updates: Partial<UserPreferencesState>) => void;
  addSupportTicket: (ticket: SupportTicket) => void;
  addActivity: (event: Omit<ActivityEvent, 'id' | 'timestamp'>) => void;
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'ipAddress'>) => void;
}

const getInitialTheme = (): ThemeMode => {
  if (typeof window === 'undefined') return 'dark';
  const saved = window.localStorage.getItem('nexus_theme');
  return saved === 'light' ? 'light' : 'dark';
};

export const useAppStore = create<AppState>((set, get) => ({
  theme: getInitialTheme(),
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  globalSearchOpen: false,

  documents: SAMPLE_DOCUMENTS,
  collections: SAMPLE_COLLECTIONS,
  folders: SAMPLE_FOLDERS,
  conversations: SAMPLE_CONVERSATIONS,
  activeConversationId: SAMPLE_CONVERSATIONS[0].id,
  users: SAMPLE_USERS,
  sharedDocuments: SAMPLE_SHARED_DOCUMENTS,
  activities: SAMPLE_ACTIVITIES,
  auditLogs: SAMPLE_AUDIT_LOGS,
  sessions: SAMPLE_SESSIONS,
  notifications: SAMPLE_NOTIFICATIONS,
  supportTickets: SAMPLE_SUPPORT_TICKETS,
  integrations: SAMPLE_INTEGRATIONS,
  rolePermissions: DEFAULT_ROLE_PERMISSIONS,
  recentSearches: [
    '2026 parental leave policy',
    'Q3 FY26 ARR growth',
    'SEV-1 response SLA',
    'MSA liability cap',
  ],
  savedSearches: ['2026 parental leave policy', 'Tier 3 procurement approval'],
  aiConfig: {
    defaultModel: 'Nexus Pro-4 (Enterprise RAG)',
    responseLength: 'Balanced',
    retrievalTopK: 8,
    hybridSearchWeight: 0.65,
    defaultCollectionId: 'all',
    temperature: 0.2,
  },
  preferences: {
    language: 'English (US)',
    timezone: 'America/Los_Angeles (UTC-08:00)',
    defaultLandingPage: '/app',
    emailDigest: true,
    processingAlerts: true,
    securityAlerts: true,
    aiInsights: false,
  },

  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('nexus_theme', theme);
      const root = window.document.documentElement;
      root.classList.remove('light', 'dark');
      root.classList.add(theme);
    }
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },

  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
  setGlobalSearchOpen: (globalSearchOpen) => set({ globalSearchOpen }),

  addDocument: (doc) =>
    set((state) => ({
      documents: [doc, ...state.documents],
      collections: state.collections.map((c) =>
        c.id === doc.collectionId
          ? { ...c, documentCount: c.documentCount + 1, lastUpdated: doc.uploadDate }
          : c
      ),
    })),

  updateDocument: (id, updates) =>
    set((state) => ({
      documents: state.documents.map((d) => (d.id === id ? { ...d, ...updates } : d)),
    })),

  deleteDocuments: (ids) =>
    set((state) => ({
      documents: state.documents.filter((d) => !ids.includes(d.id)),
    })),

  moveDocuments: (ids, collectionId, collectionName) =>
    set((state) => ({
      documents: state.documents.map((d) =>
        ids.includes(d.id)
          ? { ...d, collectionId, collectionName, lastModified: new Date().toISOString() }
          : d
      ),
    })),

  incrementDocumentViews: (id) =>
    set((state) => ({
      documents: state.documents.map((d) => (d.id === id ? { ...d, views: d.views + 1 } : d)),
    })),

  addCollection: (col) =>
    set((state) => ({ collections: [col, ...state.collections] })),

  updateCollection: (id, updates) =>
    set((state) => ({
      collections: state.collections.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),

  deleteCollection: (id) =>
    set((state) => ({
      collections: state.collections.filter((c) => c.id !== id),
    })),

  addFolder: (folder) =>
    set((state) => ({ folders: [folder, ...state.folders] })),

  setActiveConversationId: (activeConversationId) => set({ activeConversationId }),

  createConversation: (collectionId = 'all', model = get().aiConfig.defaultModel) => {
    const id = `conv-${Date.now()}`;
    const conv: ChatConversation = {
      id,
      title: 'New Enterprise Conversation',
      updatedAt: new Date().toISOString(),
      pinned: false,
      archived: false,
      collectionId,
      model,
      messages: [],
    };
    set((state) => ({
      conversations: [conv, ...state.conversations],
      activeConversationId: id,
    }));
    return id;
  },

  updateConversation: (id, updates) =>
    set((state) => ({
      conversations: state.conversations.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),

  deleteConversation: (id) =>
    set((state) => {
      const remaining = state.conversations.filter((c) => c.id !== id);
      const nextActive =
        state.activeConversationId === id ? remaining[0]?.id ?? '' : state.activeConversationId;
      return { conversations: remaining, activeConversationId: nextActive };
    }),

  clearConversationMessages: (id) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, messages: [], updatedAt: new Date().toISOString() } : c
      ),
    })),

  appendChatMessage: (conversationId, message) =>
    set((state) => ({
      conversations: state.conversations.map((c) => {
        if (c.id !== conversationId) return c;
        const isFirstUser = c.messages.length === 0 && message.role === 'user';
        return {
          ...c,
          title: isFirstUser
            ? message.content.slice(0, 48) + (message.content.length > 48 ? '...' : '')
            : c.title,
          updatedAt: message.timestamp,
          messages: [...c.messages, message],
        };
      }),
    })),

  updateChatMessage: (conversationId, messageId, updates) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: c.messages.map((m) => (m.id === messageId ? { ...m, ...updates } : m)),
            }
          : c
      ),
    })),

  replaceConversationMessagesAfter: (conversationId, messageId, newMessages) =>
    set((state) => ({
      conversations: state.conversations.map((c) => {
        if (c.id !== conversationId) return c;
        const idx = c.messages.findIndex((m) => m.id === messageId);
        if (idx === -1) return c;
        return {
          ...c,
          updatedAt: new Date().toISOString(),
          messages: [...c.messages.slice(0, idx), ...newMessages],
        };
      }),
    })),

  inviteUser: ({ name, email, role, department }) =>
    set((state) => ({
      users: [
        {
          id: `usr-${Date.now()}`,
          name,
          email,
          role,
          department,
          jobTitle: `${department} Member`,
          status: 'Invited',
          lastActive: new Date().toISOString(),
          mfaEnabled: false,
        },
        ...state.users,
      ],
    })),

  updateUser: (id, updates) =>
    set((state) => ({
      users: state.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
    })),

  removeUser: (id) =>
    set((state) => ({
      users: state.users.filter((u) => u.id !== id),
    })),

  toggleRolePermission: (role, perm) =>
    set((state) => ({
      rolePermissions: {
        ...state.rolePermissions,
        [role]: {
          ...state.rolePermissions[role],
          [perm]: !state.rolePermissions[role][perm],
        },
      },
    })),

  revokeSharedDocument: (id) =>
    set((state) => ({
      sharedDocuments: state.sharedDocuments.filter((s) => s.id !== id),
    })),

  addRecentSearch: (query) =>
    set((state) => {
      const trimmed = query.trim();
      if (!trimmed) return state;
      return {
        recentSearches: [
          trimmed,
          ...state.recentSearches.filter((q) => q.toLowerCase() !== trimmed.toLowerCase()),
        ].slice(0, 8),
      };
    }),

  toggleSavedSearch: (query) =>
    set((state) => {
      const exists = state.savedSearches.includes(query);
      return {
        savedSearches: exists
          ? state.savedSearches.filter((q) => q !== query)
          : [query, ...state.savedSearches],
      };
    }),

  revokeSession: (id) =>
    set((state) => ({
      sessions: state.sessions.filter((s) => s.id !== id),
    })),

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),

  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  deleteNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  toggleIntegration: (id) =>
    set((state) => ({
      integrations: state.integrations.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'Connected' ? 'Available' : 'Connected',
              syncedItems: item.status === 'Connected' ? undefined : 120,
              lastSync: item.status === 'Connected' ? undefined : 'Just now',
            }
          : item
      ),
    })),

  updateAIConfig: (updates) =>
    set((state) => ({ aiConfig: { ...state.aiConfig, ...updates } })),

  updatePreferences: (updates) =>
    set((state) => ({ preferences: { ...state.preferences, ...updates } })),

  addSupportTicket: (ticket) =>
    set((state) => ({ supportTickets: [ticket, ...state.supportTickets] })),

  addActivity: (event) =>
    set((state) => ({
      activities: [
        {
          ...event,
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
        },
        ...state.activities,
      ],
    })),

  addAuditLog: (entry) =>
    set((state) => ({
      auditLogs: [
        {
          ...entry,
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          ipAddress: null, // Populated only when supplied by backend
        },
        ...state.auditLogs,
      ],
    })),
}));
