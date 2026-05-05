import { AIAnalysisResult } from './ai.provider';
export declare class AIService {
    analyzeAnswer(problemId: string, userAnswer: string, aiProvider?: string): Promise<AIAnalysisResult>;
    generateFeedback(problemId: string, analysis: AIAnalysisResult): Promise<{
        feedback: string;
        learningPoints: string[];
        nextSteps: string[];
    }>;
    generateStudyRecommendations(userId: string): Promise<{
        weakAreas: string[];
        recommendedTopics: string[];
        suggestedProblems: string[];
    }>;
}
export declare const aiService: AIService;
//# sourceMappingURL=ai.service.d.ts.map