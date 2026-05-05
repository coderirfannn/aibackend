import { Schema, model, Document, Types } from 'mongoose';

export interface IUser extends Document {
  _id: Types.ObjectId;
  email: string;
  username: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: 'user' | 'admin' | 'teacher';
  isEmailVerified: boolean;
  isActive: boolean;
  preferences: {
    theme: 'light' | 'dark';
    language: string;
    notificationsEnabled: boolean;
    aiProvider: string;
  };
  stats: {
    totalProblems: number;
    correctAnswers: number;
    totalStudyTime: number;
    streak: number;
  };
  refreshTokens: string[];
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    passwordHash: {
      type: String,
      required: true,
      minlength: 60,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    avatar: {
      type: String,
      default: undefined,
    },
    role: {
      type: String,
      enum: ['user', 'admin', 'teacher'],
      default: 'user',
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    preferences: {
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
      language: { type: String, default: 'en' },
      notificationsEnabled: { type: Boolean, default: true },
      aiProvider: { type: String, default: 'gemini' },
    },
    stats: {
      totalProblems: { type: Number, default: 0 },
      correctAnswers: { type: Number, default: 0 },
      totalStudyTime: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
    },
    refreshTokens: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ createdAt: -1 });

export const User = model<IUser>('User', userSchema);
