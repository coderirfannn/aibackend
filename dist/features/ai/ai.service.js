"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiService = exports.AIService = void 0;
const ai_provider_1 = require("./ai.provider");
const problem_repository_1 = require("../ocr/problem.repository");
const logger_1 = __importDefault(require("../../config/logger"));
class AIService {
    async analyzeAnswer(problemId, userAnswer, aiProvider) {
        try {
            // Get problem
            const problem = await problem_repository_1.problemRepository.findById(problemId);
            if (!problem) {
                throw new Error('Problem not found');
            }
            // Get AI provider
            const provider = ai_provider_1.AIProviderFactory.getProvider(aiProvider);
            logger_1.default.info(`Using AI provider: ${provider.getName()}`);
            // Analyze using AI
            const analysis = await provider.analyze(problem.ocrText, userAnswer);
            // Update problem with analysis
            await problem_repository_1.problemRepository.update(problemId, {
                userAnswer,
                aiAnalysis: analysis,
                solveAttempts: (problem.solveAttempts || 0) + 1,
            });
            logger_1.default.info(`Answer analyzed for problem ${problemId}`);
            return analysis;
        }
        catch (error) {
            logger_1.default.error('AI analysis error', error);
            throw error;
        }
    }
    async generateFeedback(problemId, analysis) {
        try {
            const problem = await problem_repository_1.problemRepository.findById(problemId);
            if (!problem) {
                throw new Error('Problem not found');
            }
            // Generate structured feedback
            const feedback = analysis.isCorrect
                ? `Excellent! Your answer is correct. ${analysis.explanation}`
                : `Let's review your answer. ${analysis.explanation}`;
            const learningPoints = [
                `Understanding: ${analysis.explanation.substring(0, 100)}...`,
                ...analysis.suggestedTopics.map((t) => `Learn more about: ${t}`),
            ];
            const nextSteps = analysis.isCorrect
                ? ['Try a harder problem', 'Review related concepts', 'Test your knowledge with a quiz']
                : [
                    `Focus on: ${analysis.mistakeType || 'the weak areas'}`,
                    `Study these topics: ${analysis.weakAreas.join(', ')}`,
                    'Retry this problem after studying',
                ];
            return {
                feedback,
                learningPoints,
                nextSteps,
            };
        }
        catch (error) {
            logger_1.default.error('Feedback generation error', error);
            throw error;
        }
    }
    async generateStudyRecommendations(userId) {
        try {
            // Get user's recent problems
            const { problems } = await problem_repository_1.problemRepository.findByUserId(userId, 1, 50);
            // Aggregate weak areas
            const weakAreasMap = new Map();
            problems.forEach((p) => {
                if (p.aiAnalysis?.weakAreas) {
                    p.aiAnalysis.weakAreas.forEach((area) => {
                        weakAreasMap.set(area, (weakAreasMap.get(area) || 0) + 1);
                    });
                }
            });
            // Sort by frequency
            const weakAreas = Array.from(weakAreasMap.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map((entry) => entry[0]);
            const recommendedTopics = Array.from(new Set(problems
                .filter((p) => !p.aiAnalysis?.isCorrect)
                .flatMap((p) => p.aiAnalysis?.suggestedTopics || []))).slice(0, 5);
            return {
                weakAreas,
                recommendedTopics,
                suggestedProblems: problems.slice(0, 3).map((p) => p._id.toString()),
            };
        }
        catch (error) {
            logger_1.default.error('Study recommendations error', error);
            throw error;
        }
    }
}
exports.AIService = AIService;
exports.aiService = new AIService();
//# sourceMappingURL=ai.service.js.map