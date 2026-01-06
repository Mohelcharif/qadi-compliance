import mongoose, { Document, Schema } from 'mongoose';
import { VideoIssue, Comment } from '../types/index.js';

export interface IVideo extends Document {
  name: string;
  originalFilename: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  duration: number;
  thumbnailPath?: string;
  playbook: mongoose.Types.ObjectId;
  status: 'pending-upload' | 'processing' | 'under-review' | 'approved' | 'rejected';
  uploadedBy: mongoose.Types.ObjectId;
  uploadedAt: Date;
  lastModified: Date;
  deleted: boolean;
  deletedAt?: Date;
  deletedBy?: mongoose.Types.ObjectId;
  analysis?: {
    performedAt: Date;
    complianceScore: number;
    issuesDetected: number;
    executiveSummary: string;
    issues: VideoIssue[];
  };
  comments: Comment[];
  metadata: {
    tags: string[];
    category: string;
    confidentialityLevel: string;
  };
}

const videoIssueSchema = new Schema<VideoIssue>(
  {
    id: { type: String, required: true },
    timestamp: { type: Number, required: true },
    type: { type: String, enum: ['text', 'image', 'audio'], required: true },
    category: { type: String, required: true },
    severity: { type: String, enum: ['high', 'medium', 'low'], required: true },
    description: { type: String, required: true },
    rationale: { type: String, required: true },
    content: { type: String },
    imageUrl: { type: String }
  },
  { _id: false }
);

const commentSchema = new Schema(
  {
    userId: { type: String, required: true },
    userEmail: { type: String, required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    resolved: { type: Boolean, default: false }
  },
  { _id: true }
);

const videoSchema = new Schema<IVideo>(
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
    duration: {
      type: Number,
      default: 0
    },
    thumbnailPath: {
      type: String
    },
    playbook: {
      type: Schema.Types.ObjectId,
      ref: 'Playbook',
      required: true
    },
    status: {
      type: String,
      enum: ['pending-upload', 'processing', 'under-review', 'approved', 'rejected'],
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
      complianceScore: { type: Number },
      issuesDetected: { type: Number },
      executiveSummary: { type: String },
      issues: [videoIssueSchema]
    },
    comments: [commentSchema],
    metadata: {
      tags: [{ type: String }],
      category: { type: String, default: 'marketing' },
      confidentialityLevel: { type: String, default: 'internal' }
    }
  },
  {
    timestamps: true
  }
);

videoSchema.index({ name: 'text' });
videoSchema.index({ status: 1 });
videoSchema.index({ uploadedBy: 1 });
videoSchema.index({ playbook: 1 });
videoSchema.index({ deleted: 1 });

export const Video = mongoose.model<IVideo>('Video', videoSchema);
