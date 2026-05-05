import { Document, Types } from 'mongoose';
export interface ILearningSession extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    mode: 'learn' | 'exam' | 'code';
    startTime: Date;
    endTime?: Date;
    totalDuration: number;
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
export declare const LearningSession: import("mongoose").Model<ILearningSession, {}, {}, {}, Document<unknown, {}, ILearningSession> & ILearningSession & Required<{
    _id: Types.ObjectId;
}>, any>;
//# sourceMappingURL=LearningSession.d.ts.map