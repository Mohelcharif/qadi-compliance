import mongoose, { Document, Schema } from 'mongoose';
import {
  ComplianceIssue,
  CaseLaw,
  SuggestedEdit,
  Comment,
  RiskFeedback
} from '../types/index.js';

export interface IDocument extends Document {
  name: string;
  originalFilename: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  pageCount: number;
  extractedText: string;
  playbook: mongoose.Types.ObjectId;
  status: 'pending-upload' | 'under-review' | 'approved' | 'rejected';
  uploadedBy: mongoose.Types.ObjectId;
  uploadedAt: Date;
  lastModified: Date;
  deleted: boolean;
  deletedAt?: Date;
  deletedBy?: mongoose.Types.ObjectId;
  analysis?: {
    performedAt: Date;
    overallRiskScore: number;
    riskRationale: string;
    issues: ComplianceIssue[];
    caseLaw: CaseLaw[];
    suggestedEdits: SuggestedEdit[];
    keyFindings: string[];
    executiveSummary: string;
  };
  comments: Comment[];
  riskFeedback: RiskFeedback[];
  metadata: {
    tags: string[];
    category: string;
    confidentialityLevel: string;
  };
}

const complianceIssueSchema = new Schema<ComplianceIssue>(
  {
    id: { type: String, required: true },
    category: { type: String, required: true },
    severity: { type: String, enum: ['high', 'medium', 'low'], required: true },
    description: { type: String, required: true },
    pageReferences: [{ type: Number }],
    affectedClauses: [{ type: String }],
    recommendation: { type: String, required: true },
    textSnippet: { type: String },
    timestamp: { type: Number }
  },
  { _id: false }
);

const caseLawSchema = new Schema<CaseLaw>(
  {
    caseName: { type: String, required: true },
    citation: { type: String, required: true },
    relevance: { type: String, required: true },
    impact: { type: String }
  },
  { _id: false }
);

const suggestedEditSchema = new Schema<SuggestedEdit>(
  {
    id: { type: String, required: true },
    pageNumber: { type: Number, required: true },
    lineNumber: { type: Number },
    originalText: { type: String, required: true },
    suggestedText: { type: String, required: true },
    rationale: { type: String, required: true },
    priority: { type: String, enum: ['critical', 'recommended', 'optional'], required: true }
  },
  { _id: false }
);

const commentSchema = new Schema<Comment>(
  {
    userId: { type: String, required: true },
    userEmail: { type: String, required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    resolved: { type: Boolean, default: false }
  },
  { _id: true }
);

const riskFeedbackSchema = new Schema<RiskFeedback>(
  {
    riskId: { type: String, required: true },
    userId: { type: String, required: true },
    isHelpful: { type: Boolean, required: true },
    feedback: { type: String },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const documentSchema = new Schema<IDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    originalFilename: {
      type: String,
      required: true
    },
    filePath: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    fileType: {
      type: String,
      required: true
    },
    pageCount: {
      type: Number,
      default: 0
    },
    extractedText: {
      type: String,
      default: ''
    },
    playbook: {
      type: Schema.Types.ObjectId,
      ref: 'Playbook',
      required: true
    },
    status: {
      type: String,
      enum: ['pending-upload', 'under-review', 'approved', 'rejected'],
      default: 'pending-upload'
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    lastModified: {
      type: Date,
      default: Date.now
    },
    deleted: {
      type: Boolean,
      default: false
    },
    deletedAt: {
      type: Date
    },
    deletedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    analysis: {
      performedAt: { type: Date },
      overallRiskScore: { type: Number },
      riskRationale: { type: String },
      issues: [complianceIssueSchema],
      caseLaw: [caseLawSchema],
      suggestedEdits: [suggestedEditSchema],
      keyFindings: [{ type: String }],
      executiveSummary: { type: String }
    },
    comments: [commentSchema],
    riskFeedback: [riskFeedbackSchema],
    metadata: {
      tags: [{ type: String }],
      category: { type: String, default: 'general' },
      confidentialityLevel: { type: String, default: 'internal' }
    }
  },
  {
    timestamps: true
  }
);

documentSchema.index({ name: 'text', extractedText: 'text' });
documentSchema.index({ status: 1 });
documentSchema.index({ uploadedBy: 1 });
documentSchema.index({ playbook: 1 });
documentSchema.index({ deleted: 1 });

export const DocumentModel = mongoose.model<IDocument>('Document', documentSchema);
