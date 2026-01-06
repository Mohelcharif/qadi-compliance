import { Request } from 'express';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  organization: string;
  iat?: number;
  exp?: number;
}

export interface AuthRequest extends Request {
  user?: JWTPayload;
}

export interface ComplianceIssue {
  id: string;
  category: string;
  severity: 'high' | 'medium' | 'low';
  description: string;
  pageReferences: number[];
  affectedClauses: string[];
  recommendation: string;
  textSnippet?: string;
  timestamp?: number;
}

export interface CaseLaw {
  caseName: string;
  citation: string;
  relevance: string;
  impact: string;
}

export interface ApplicableLaw {
  lawName: string;
  status: 'compliant' | 'non-compliant' | 'review-needed';
  details: string;
  requirements: string[];
}

export interface SuggestedEdit {
  id: string;
  pageNumber: number;
  lineNumber?: number;
  originalText: string;
  suggestedText: string;
  rationale: string;
  priority: 'critical' | 'recommended' | 'optional';
}

export interface AIAnalysisResponse {
  overallRiskScore: number;
  riskRationale: string;
  complianceIssues: ComplianceIssue[];
  relevantCaseLaw: CaseLaw[];
  applicableLaws: ApplicableLaw[];
  suggestedEdits: SuggestedEdit[];
  keyFindings: string[];
  executiveSummary: string;
}

export interface VideoIssue {
  id: string;
  timestamp: number;
  type: 'text' | 'image' | 'audio';
  category: string;
  severity: 'high' | 'medium' | 'low';
  description: string;
  rationale: string;
  content?: string;
  imageUrl?: string;
}

export interface VideoAnalysisResponse {
  complianceScore: number;
  issuesDetected: number;
  executiveSummary: string;
  issues: VideoIssue[];
}

export interface PlaybookRule {
  id: string;
  category: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  mustInclude?: string[];
  mustNotInclude?: string[];
  regex?: string;
  aiInstruction: string;
}

export interface CheckpointDefinition {
  id: string;
  name: string;
  description: string;
  criteria: string[];
  automatable: boolean;
  requiredForApproval: boolean;
}

export interface Comment {
  _id?: string;
  userId: string;
  userEmail: string;
  text: string;
  createdAt: Date;
  resolved: boolean;
}

export interface RiskFeedback {
  riskId: string;
  userId: string;
  isHelpful: boolean;
  feedback?: string;
  createdAt: Date;
}
