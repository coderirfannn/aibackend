import { ILearningSession } from '../../database/models/LearningSession';
import { IAnalysisResult } from '../../database/models/AnalysisResult';
export declare class LearningSessionRepository {
    create(userId: string, mode: string): Promise<ILearningSession>;
    findById(id: string): Promise<ILearningSession | null>;
    findByUserId(userId: string, limit?: number): Promise<ILearningSession[]>;
    endSession(sessionId: string, correctCount: number, problemCount: number): Promise<void>;
    updateWeakAreas(sessionId: string, weakAreas: Array<{
        area: string;
        frequency: number;
    }>): Promise<void>;
}
export declare const learningSessionRepository: LearningSessionRepository;
export declare class AnalysisResultRepository {
    create(data: Partial<IAnalysisResult>): Promise<IAnalysisResult>;
    findByProblemId(problemId: string): Promise<IAnalysisResult | null>;
    findByUserId(userId: string, limit?: number): Promise<IAnalysisResult[]>;
    getMistakeFrequency(userId: string): Promise<Record<string, number>>;
    getConceptMastery(userId: string): Promise<Record<string, {
        correct: number;
        total: number;
        percentage: number;
    }>>;
}
export declare const analysisResultRepository: AnalysisResultRepository;
//# sourceMappingURL=analysis.repository.d.ts.map