export type UserRole =
  | 'Super Admin'
  | 'Organization Admin'
  | 'Manager'
  | 'Employee'
  | 'Viewer';

export type PermissionKey =
  | 'upload_documents'
  | 'view_documents'
  | 'delete_documents'
  | 'download_documents'
  | 'share_documents'
  | 'create_collections'
  | 'manage_users'
  | 'access_analytics'
  | 'manage_org_settings';

export type FileFormat = 'PDF' | 'DOCX' | 'DOC' | 'TXT' | 'CSV' | 'XLSX' | 'PPTX';

export type ProcessingStatus =
  | 'Uploading'
  | 'Processing'
  | 'Extracting Text'
  | 'Generating Embeddings'
  | 'Indexed'
  | 'Failed';

export type UploadStageStatus = 'completed' | 'active' | 'pending' | 'failed';

export interface UploadPipelineStep {
  key: string;
  label: string;
  status: UploadStageStatus;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  industry: string;
  description: string;
  contactEmail: string;
  plan: 'Starter' | 'Professional' | 'Enterprise';
  storageLimitBytes: number;
  maxFileSizeMb: number;
  memberCount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  department: string;
  jobTitle: string;
  bio?: string;
  status: 'Active' | 'Invited' | 'Suspended';
  lastActive: string;
  mfaEnabled: boolean;
}

export interface DocumentPage {
  pageNumber: number;
  title: string;
  content: string;
}

export interface EnterpriseDocument {
  id: string;
  name: string;
  format: FileFormat;
  sizeBytes: number;
  uploadedBy: string;
  uploadedById: string;
  uploadDate: string;
  lastModified: string;
  status: ProcessingStatus;
  collectionId: string;
  collectionName: string;
  department: string;
  category: string;
  folderId?: string;
  folderPath?: string;
  description: string;
  tags: string[];
  accessLevel: 'Organization' | 'Department' | 'Restricted' | 'Private';
  pageCount: number;
  chunkCount: number;
  embeddingModel: string;
  summary: string;
  keyPoints: string[];
  pages: DocumentPage[];
  views: number;
  relatedDocumentIds: string[];
}

export interface KnowledgeCollection {
  id: string;
  name: string;
  description: string;
  department: string;
  owner: string;
  ownerId: string;
  documentCount: number;
  memberCount: number;
  visibility: 'Organization' | 'Department' | 'Private';
  color: string;
  lastUpdated: string;
  tags: string[];
}

export interface KnowledgeFolder {
  id: string;
  name: string;
  collectionId: string;
  department: string;
  parentId?: string | null;
  documentCount: number;
  updatedAt: string;
}

export interface SourceCitation {
  id: string;
  documentId: string;
  documentName: string;
  pageNumber: number;
  snippet: string;
  relevanceScore: number;
}

export type ChatResponseLength = 'Concise' | 'Balanced' | 'Detailed';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  model?: string;
  citations?: SourceCitation[];
  feedback?: 'up' | 'down' | null;
  followUpSuggestions?: string[];
  isError?: boolean;
}

export interface ChatConversation {
  id: string;
  title: string;
  updatedAt: string;
  pinned: boolean;
  archived: boolean;
  collectionId: string | 'all';
  model: string;
  messages: ChatMessage[];
}

export type SearchMode = 'semantic' | 'keyword' | 'hybrid';

export interface SearchResult {
  id: string;
  documentId: string;
  documentName: string;
  format: FileFormat;
  snippet: string;
  matchedTerms: string[];
  relevance: number;
  pageNumber: number;
  category: string;
  department: string;
  collectionName: string;
  owner: string;
  uploadDate: string;
}

export interface SharedDocumentItem {
  id: string;
  documentId: string;
  documentName: string;
  format: FileFormat;
  sharedBy: string;
  sharedByEmail: string;
  sharedDate: string;
  permissionLevel: 'Can View' | 'Can Comment' | 'Can Edit';
  accessStatus: 'Active' | 'Expiring Soon' | 'Revoked';
  collectionName: string;
}

export interface ActivityEvent {
  id: string;
  actor: string;
  actorRole: string;
  action: string;
  target: string;
  targetType: 'document' | 'collection' | 'user' | 'search' | 'security';
  department: string;
  timestamp: string;
}

export interface AuditLogEntry {
  id: string;
  event: string;
  category: 'Auth' | 'Document' | 'Permission' | 'Admin';
  user: string;
  userEmail: string;
  timestamp: string;
  ipAddress: string | null; // Only populated when supplied by backend
  status: 'Success' | 'Warning' | 'Blocked';
  details: string;
}

export interface ActiveSession {
  id: string;
  device: string;
  browser: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export interface AppNotification {
  id: string;
  category:
    | 'Document Processing'
    | 'Team Invitations'
    | 'Document Sharing'
    | 'Security Alerts'
    | 'AI Activity';
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  lastReply: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  category: string;
  status: 'Connected' | 'Available';
  syncedItems?: number;
  lastSync?: string;
}
