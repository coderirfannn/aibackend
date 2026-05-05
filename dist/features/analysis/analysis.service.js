"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analysisService = exports.AnalysisService = void 0;
const mongoose_1 = require("mongoose");
const analysis_repository_1 = require("./analysis.repository");
const problem_repository_1 = require("../ocr/problem.repository");
const logger_1 = __importDefault(require("../../config/logger"));
class AnalysisService {
    async startLearningSession(userId, mode) {
        try {
            const session = await analysis_repository_1.learningSessionRepository.create(userId, mode);
            logger_1.default.info(`Learning session started: ${session._id}`);
            return session;
        }
        catch (error) {
            logger_1.default.error('Error starting learning session', error);
            throw error;
        }
    }
    async endLearningSession(sessionId) {
        try {
            const session = await analysis_repository_1.learningSessionRepository.findById(sessionId);
            if (!session) {
                throw new Error('Session not found');
            }
            // Get problems in session
            const { problems } = await problem_repository_1.problemRepository.findByUserIdAndMode(session.userId.toString(), session.mode);
            const correctCount = problems.filter((p) => p.aiAnalysis?.isCorrect).length;
            const problemCount = problems.length;
            await analysis_repository_1.learningSessionRepository.endSession(sessionId, correctCount, problemCount);
            // Update weak areas
            const weakAreasMap = new Map();
            problems.forEach((p) => {
                if (p.aiAnalysis?.weakAreas) {
                    p.aiAnalysis.weakAreas.forEach((area) => {
                        weakAreasMap.set(area, (weakAreasMap.get(area) || 0) + 1);
                    });
                }
            });
            const weakAreas = Array.from(weakAreasMap.entries())
                .map(([area, frequency]) => ({ area, frequency }))
                .sort((a, b) => b.frequency - a.frequency);
            await analysis_repository_1.learningSessionRepository.updateWeakAreas(sessionId, weakAreas);
            logger_1.default.info(`Learning session ended: ${sessionId}`);
            return {
                sessionId,
                correctCount,
                problemCount,
                accuracy: ((correctCount / problemCount) * 100).toFixed(2),
                weakAreas,
            };
        }
        catch (error) {
            logger_1.default.error('Error ending learning session', error);
            throw error;
        }
    }
    async getMistakeAnalysis(userId) {
        try {
            const frequency = await analysis_repository_1.analysisResultRepository.getMistakeFrequency(userId);
            const masteryByTopic = await analysis_repository_1.analysisResultRepository.getConceptMastery(userId);
            return {
                mistakeFrequency: frequency,
                conceptMastery: masteryByTopic,
                topWeakAreas: Object.entries(masteryByTopic)
                    .filter(([_, data]) => data.percentage < 70)
                    .sort((a, b) => a[1].percentage - b[1].percentage)
                    .slice(0, 5)
                    .map(([concept, data]) => ({ concept, ...data })),
            };
        }
        catch (error) {
            logger_1.default.error('Error analyzing mistakes', error);
            throw error;
        }
    }
    async getDetailedAnalysis(userId) {
        try {
            const results = await analysis_repository_1.analysisResultRepository.findByUserId(userId, 100);
            const sessions = await analysis_repository_1.learningSessionRepository.findByUserId(userId, 10);
            // Calculate statistics
            const totalAnalyzed = results.length;
            const avgConfidence = results.length > 0
                ? results.reduce((sum, r) => sum + r.confidence, 0) / results.length
                : 0;
            const totalStudyTime = sessions.reduce((sum, s) => sum + s.totalDuration, 0);
            const avgAccuracy = sessions.length > 0
                ? sessions.reduce((sum, s) => sum + s.accuracy, 0) / sessions.length
                : 0;
            return {
                overview: {
                    totalProblemsAnalyzed: totalAnalyzed,
                    averageConfidence: avgConfidence.toFixed(2),
                    totalStudyTime: `${(totalStudyTime / 60).toFixed(0)} minutes`,
                    averageAccuracy: avgAccuracy.toFixed(2),
                },
                recentSessions: sessions.slice(0, 5),
                topTopics: Array.from(new Set(results.flatMap((r) => r.conceptsInvolved))).slice(0, 10),
                recommendedReview: results
                    .filter((r) => r.confidence < 0.7)
                    .slice(0, 5)
                    .map((r) => ({ mistakeType: r.mistakeType, topics: r.relatedTopics })),
            };
        }
        catch (error) {
            logger_1.default.error('Error getting detailed analysis', error);
            throw error;
        }
    }
    async recordMistake(problemId, userId, mistakeType, mistakeDescription, confidence) {
        try {
            const problem = await problem_repository_1.problemRepository.findById(problemId);
            if (!problem) {
                throw new Error('Problem not found');
            }
            const analysis = await analysis_repository_1.analysisResultRepository.create({
                problemId: problem._id,
                userId: new mongoose_1.Types.ObjectId(userId),
                mistakeType,
                mistakeDescription,
                confidence,
                conceptsInvolved: problem.aiAnalysis?.weakAreas || [],
                relatedTopics: problem.aiAnalysis?.suggestedTopics || [],
            });
            logger_1.default.info(`Mistake recorded: ${analysis._id}`);
            return analysis;
        }
        catch (error) {
            logger_1.default.error('Error recording mistake', error);
            throw error;
        }
    }
}
exports.AnalysisService = AnalysisService;
exports.analysisService = new AnalysisService();
//# sourceMappingURL=analysis.service.js.map