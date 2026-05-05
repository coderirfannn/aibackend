import { Document, Types } from 'mongoose';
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
export declare const AnalysisResult: import("mongoose").Model<IAnalysisResult, {}, {}, {}, Document<unknown, {}, IAnalysisResult> & IAnalysisResult & Required<{
    _id: Types.ObjectId;
}>, any>;
//# sourceMappingURL=AnalysisResult.d.ts.map