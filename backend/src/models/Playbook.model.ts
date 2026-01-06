import mongoose, { Document, Schema } from 'mongoose';
import { PlaybookRule, CheckpointDefinition } from '../types/index.js';

export interface IPlaybook extends Document {
  name: string;
  version: string;
  description: string;
  isActive: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  rules: PlaybookRule[];
  checkpoints: CheckpointDefinition[];
  reviewCriteria: {
    autoApproveThreshold: number;
    requiresHumanReview: string[];
  };
}

const playbookRuleSchema = new Schema<PlaybookRule>(
  {
    id: { type: String, required: true },
    category: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    severity: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low'],
      required: true
    },
    mustInclude: [{ type: String }],
    mustNotInclude: [{ type: String }],
    regex: { type: String },
    aiInstruction: { type: String, required: true }
  },
  { _id: false }
);

const checkpointSchema = new Schema<CheckpointDefinition>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    criteria: [{ type: String }],
    automatable: { type: Boolean, default: false },
    requiredForApproval: { type: Boolean, default: true }
  },
  { _id: false }
);

const playbookSchema = new Schema<IPlaybook>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    version: {
      type: String,
      required: true,
      default: '1.0'
    },
    description: {
      type: String,
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rules: [playbookRuleSchema],
    checkpoints: [checkpointSchema],
    reviewCriteria: {
      autoApproveThreshold: { type: Number, default: 1.5 },
      requiresHumanReview: [{ type: String }]
    }
  },
  {
    timestamps: true
  }
);

playbookSchema.index({ name: 1, version: 1 }, { unique: true });
playbookSchema.index({ isActive: 1 });

export const Playbook = mongoose.model<IPlaybook>('Playbook', playbookSchema);
