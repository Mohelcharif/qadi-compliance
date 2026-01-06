export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export interface Playbook {
  id: string;
  name: string;
  description: string;
  rules: Rule[];
  createdAt: string;
  updatedAt: string;
}

export interface Rule {
  id: string;
  category: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  ftcCitation?: string;
}

export type DocumentStatus = 'under_review' | 'approved' | 'rejected';

export interface Document {
  id: string;
  name: string;
  fileUrl: string;
  status: DocumentStatus;
  playbookId: string;
  playbook?: Playbook;
  uploadedBy: string;
  uploader?: User;
  uploadedAt: string;
  analysisId?: string;
  analysis?: Analysis;
}

export interface Analysis {
  id: string;
  documentId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  risks: Risk[];
  summary?: string;
  completedAt?: string;
  createdAt: string;
}

export type RiskSeverity = 'high' | 'medium' | 'low';

export interface Risk {
  id: string;
  analysisId: string;
  category: string;
  severity: RiskSeverity;
  description: string;
  rationale: string;
  ftcCitation?: string;
  suggestedEdit?: string;
  location?: {
    page?: number;
    section?: string;
    lineNumber?: number;
  };
  feedback?: 'approved' | 'rejected';
}

export interface Video {
  id: string;
  name: string;
  fileUrl: string;
  thumbnailUrl?: string;
  duration?: number;
  uploadedBy: string;
  uploader?: User;
  uploadedAt: string;
  analysisId?: string;
  analysis?: VideoAnalysis;
}

export interface VideoAnalysis {
  id: string;
  videoId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  complianceScore?: number;
  issues: VideoIssue[];
  summary?: string;
  completedAt?: string;
  createdAt: string;
}

export type VideoIssueType = 'visual' | 'audio' | 'text' | 'combination';
export type VideoIssueSeverity = 'high' | 'medium' | 'low';

export interface VideoIssue {
  id: string;
  analysisId: string;
  type: VideoIssueType;
  severity: VideoIssueSeverity;
  timestamp: number;
  description: string;
  rationale: string;
  ftcCitation?: string;
  frameUrl?: string;
  suggestedFix?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}
