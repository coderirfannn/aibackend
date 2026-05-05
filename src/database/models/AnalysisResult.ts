import { Schema, model, Document, Types } from 'mongoose';

export interface IAnalysisResult extends Document {
  _id: Types.ObjectId;
  problemId: Types.ObjectId;
  userId: Types.ObjectId;
  mistakeType: string;
  mistakeDescription: string;
  confidence: number;
  conceptsInvolved: string[];
  relatedTopics: string[];
  recommendedResources: Array<{
    type: string;
    title: string;
    url: string;
  }>;
  practiceProblems: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const analysisResultSchema = new Schema<IAnalysisResult>(
  {
    problemId: {
      type: Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mistakeType: {
      type: String,
      required: true,
    },
    mistakeDescription: {
      type: String,
      required: true,
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    conceptsInvolved: [String],
    relatedTopics: [String],
    recommendedResources: [
      {
        type: String,
        title: String,
        url: String,
      },
    ],
    practiceProblems: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Problem',
      },
    ],
  },
  { timestamps: true }
);

// Indexes
analysisResultSchema.index({ userId: 1, createdAt: -1 });
analysisResultSchema.index({ problemId: 1 });
analysisResultSchema.index({ mistakeType: 1 });

export const AnalysisResult = model<IAnalysisResult>('AnalysisResult', analysisResultSchema);
