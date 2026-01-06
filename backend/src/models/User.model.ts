import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcrypt';

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  name: string;
  role: 'admin' | 'reviewer' | 'user';
  organization: string;
  createdAt: Date;
  lastLoginAt?: Date;
  preferences: {
    defaultPlaybook?: string;
    emailNotifications: boolean;
    theme: 'light' | 'dark';
  };
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    role: {
      type: String,
      enum: ['admin', 'reviewer', 'user'],
      default: 'user'
    },
    organization: {
      type: String,
      default: 'Default Organization'
    },
    lastLoginAt: {
      type: Date
    },
    preferences: {
      defaultPlaybook: {
        type: String
      },
      emailNotifications: {
        type: Boolean,
        default: true
      },
      theme: {
        type: String,
        enum: ['light', 'dark'],
        default: 'light'
      }
    }
  },
  {
    timestamps: true
  }
);

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) {
    return next();
  }
  // Password is already hashed when passed, no need to hash again
  next();
});

export const User = mongoose.model<IUser>('User', userSchema);
