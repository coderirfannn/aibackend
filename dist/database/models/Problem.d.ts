import { Document, Types } from 'mongoose';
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
    timeSpent: number;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Problem: import("mongoose").Model<IProblem, {}, {}, {}, Document<unknown, {}, IProblem> & IProblem & Required<{
    _id: Types.ObjectId;
}>, any>;
//# sourceMappingURL=Problem.d.ts.map