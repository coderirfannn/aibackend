import { Document, Types } from 'mongoose';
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
export declare const User: import("mongoose").Model<IUser, {}, {}, {}, Document<unknown, {}, IUser> & IUser & Required<{
    _id: Types.ObjectId;
}>, any>;
//# sourceMappingURL=User.d.ts.map