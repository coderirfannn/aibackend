export declare class AnalysisService {
    startLearningSession(userId: string, mode: 'learn' | 'exam' | 'code'): Promise<import("../../database/models/LearningSession").ILearningSession>;
    endLearningSession(sessionId: string): Promise<{
        sessionId: string;
        correctCount: number;
        problemCount: number;
        accuracy: string;
        weakAreas: {
            area: string;
            frequency: number;
        }[];
    }>;
    getMistakeAnalysis(userId: string): Promise<{
        mistakeFrequency: Record<string, number>;
        conceptMastery: Record<string, {
            correct: number;
            total: number;
            percentage: number;
        }>;
        topWeakAreas: {
            correct: number;
            total: number;
            percentage: number;
            concept: string;
        }[];
    }>;
    getDetailedAnalysis(userId: string): Promise<{
        overview: {
            totalProblemsAnalyzed: number;
            averageConfidence: string;
            totalStudyTime: string;
            averageAccuracy: string;
        };
        recentSessions: import("../../database/models/LearningSession").ILearningSession[];
        topTopics: string[];
        recommendedReview: {
            mistakeType: string;
            topics: string[];
        }[];
    }>;
    recordMistake(problemId: string, userId: string, mistakeType: string, mistakeDescription: string, confidence: number): Promise<import("../../database/models/AnalysisResult").IAnalysisResult>;
}
export declare const analysisService: AnalysisService;
//# sourceMappingURL=analysis.service.d.ts.map