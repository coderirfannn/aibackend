import { Schema, model, Document, Types } from 'mongoose';

export interface ILearningSession extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  mode: 'learn' | 'exam' | 'code';
  startTime: Date;
  endTime?: Date;
  totalDuration: number; // in seconds
  problemCount: number;
  correctCount: number;
  accuracy: number;
  weakAreas: Array<{
    area: string;
    frequency: number;
    lastOccurred: Date;
  }>;
  isCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const learningSessionSchema = new Schema<ILearningSession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mode: {
      type: String,
      enum: ['learn', 'exam', 'code'],
      required: true,
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
    },
    totalDuration: {
      type: Number,
      default: 0,
    },
    problemCount: {
      type: Number,
      default: 0,
    },
    correctCount: {
      type: Number,
      default: 0,
    },
    accuracy: {
      type: Number,
      default: 0,
    },
    weakAreas: [
      {
        area: String,
        frequency: Number,
        lastOccurred: Date,
      },
    ],
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Indexes
learningSessionSchema.index({ userId: 1, createdAt: -1 });
learningSessionSchema.index({ isCompleted: 1 });

export const LearningSession = model<ILearningSession>('LearningSession', learningSessionSchema);
