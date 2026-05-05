import { Schema, model, Document, Types } from 'mongoose';

export interface IProblem extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  description?: string;
  imageUrl: string;
  imageS3Key?: string;
  mode: 'learn' | 'exam' | 'code';
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  ocrText: string;
  userAnswer?: string;
  aiAnalysis?: {
    isCorrect: boolean;
    confidence: number;
    explanation: string;
    mistakeType?: string;
    weakAreas: string[];
    suggestedTopics: string[];
  };
  feedback?: {
    feedback: string;
    learningPoints: string[];
    nextSteps: string[];
  };
  solveAttempts: number;
  timeSpent: number; // in seconds
  createdAt: Date;
  updatedAt: Date;
}

const problemSchema = new Schema<IProblem>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    imageS3Key: {
      type: String,
    },
    mode: {
      type: String,
      enum: ['learn', 'exam', 'code'],
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    ocrText: {
      type: String,
      required: true,
    },
    userAnswer: {
      type: String,
    },
    aiAnalysis: {
      isCorrect: Boolean,
      confidence: Number,
      explanation: String,
      mistakeType: String,
      weakAreas: [String],
      suggestedTopics: [String],
    },
    feedback: {
      feedback: String,
      learningPoints: [String],
      nextSteps: [String],
    },
    solveAttempts: {
      type: Number,
      default: 1,
    },
    timeSpent: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Indexes
problemSchema.index({ userId: 1, createdAt: -1 });
problemSchema.index({ userId: 1, mode: 1 });
problemSchema.index({ subject: 1 });
problemSchema.index({ difficulty: 1 });

export const Problem = model<IProblem>('Problem', problemSchema);
