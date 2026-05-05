"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analysisResultRepository = exports.AnalysisResultRepository = exports.learningSessionRepository = exports.LearningSessionRepository = void 0;
const LearningSession_1 = require("../../database/models/LearningSession");
const AnalysisResult_1 = require("../../database/models/AnalysisResult");
const logger_1 = __importDefault(require("../../config/logger"));
class LearningSessionRepository {
    async create(userId, mode) {
        try {
            const session = new LearningSession_1.LearningSession({
                userId,
                mode,
            });
            return await session.save();
        }
        catch (error) {
            logger_1.default.error('Error creating learning session', error);
            throw error;
        }
    }
    async findById(id) {
        try {
            return await LearningSession_1.LearningSession.findById(id);
        }
        catch (error) {
            logger_1.default.error('Error finding learning session', error);
            return null;
        }
    }
    async findByUserId(userId, limit = 10) {
        try {
            return await LearningSession_1.LearningSession.find({ userId })
                .sort({ createdAt: -1 })
                .limit(limit);
        }
        catch (error) {
            logger_1.default.error('Error finding learning sessions', error);
            throw error;
        }
    }
    async endSession(sessionId, correctCount, problemCount) {
        try {
            const accuracy = problemCount > 0 ? (correctCount / problemCount) * 100 : 0;
            const session = await LearningSession_1.LearningSession.findById(sessionId);
            if (session) {
                const duration = Math.floor((Date.now() - session.startTime.getTime()) / 1000);
                await LearningSession_1.LearningSession.updateOne({ _id: sessionId }, {
                    endTime: new Date(),
                    totalDuration: duration,
                    problemCount,
                    correctCount,
                    accuracy,
                    isCompleted: true,
                });
            }
        }
        catch (error) {
            logger_1.default.error('Error ending learning session', error);
            throw error;
        }
    }
    async updateWeakAreas(sessionId, weakAreas) {
        try {
            await LearningSession_1.LearningSession.updateOne({ _id: sessionId }, {
                weakAreas: weakAreas.map((wa) => ({
                    area: wa.area,
                    frequency: wa.frequency,
                    lastOccurred: new Date(),
                })),
            });
        }
        catch (error) {
            logger_1.default.error('Error updating weak areas', error);
            throw error;
        }
    }
}
exports.LearningSessionRepository = LearningSessionRepository;
exports.learningSessionRepository = new LearningSessionRepository();
class AnalysisResultRepository {
    async create(data) {
        try {
            const result = new AnalysisResult_1.AnalysisResult(data);
            return await result.save();
        }
        catch (error) {
            logger_1.default.error('Error creating analysis result', error);
            throw error;
        }
    }
    async findByProblemId(problemId) {
        try {
            return await AnalysisResult_1.AnalysisResult.findOne({ problemId });
        }
        catch (error) {
            logger_1.default.error('Error finding analysis result', error);
            return null;
        }
    }
    async findByUserId(userId, limit = 20) {
        try {
            return await AnalysisResult_1.AnalysisResult.find({ userId })
                .sort({ createdAt: -1 })
                .limit(limit)
                .populate('problemId')
                .populate('practiceProblems');
        }
        catch (error) {
            logger_1.default.error('Error finding analysis results', error);
            throw error;
        }
    }
    async getMistakeFrequency(userId) {
        try {
            const results = await AnalysisResult_1.AnalysisResult.find({ userId });
            const frequency = {};
            results.forEach((r) => {
                if (r.mistakeType) {
                    frequency[r.mistakeType] = (frequency[r.mistakeType] || 0) + 1;
                }
            });
            return frequency;
        }
        catch (error) {
            logger_1.default.error('Error getting mistake frequency', error);
            throw error;
        }
    }
    async getConceptMastery(userId) {
        try {
            const results = await AnalysisResult_1.AnalysisResult.find({ userId });
            const mastery = {};
            results.forEach((r) => {
                r.conceptsInvolved.forEach((concept) => {
                    if (!mastery[concept]) {
                        mastery[concept] = { correct: 0, total: 0 };
                    }
                    mastery[concept].total += 1;
                    // Assuming higher confidence means correct
                    if (r.confidence > 0.5) {
                        mastery[concept].correct += 1;
                    }
                });
            });
            // Convert to percentages
            const masteryWithPercentage = {};
            Object.entries(mastery).forEach(([concept, data]) => {
                masteryWithPercentage[concept] = {
                    ...data,
                    percentage: (data.correct / data.total) * 100,
                };
            });
            return masteryWithPercentage;
        }
        catch (error) {
            logger_1.default.error('Error getting concept mastery', error);
            throw error;
        }
    }
}
exports.AnalysisResultRepository = AnalysisResultRepository;
exports.analysisResultRepository = new AnalysisResultRepository();
//# sourceMappingURL=analysis.repository.js.map