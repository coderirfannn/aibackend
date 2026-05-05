"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiController = exports.AIController = void 0;
const ai_service_1 = require("./ai.service");
const problem_repository_1 = require("../ocr/problem.repository");
const errorHandler_1 = require("../../middlewares/errorHandler");
const response_1 = require("../../utils/response");
const errors_1 = require("../../utils/errors");
class AIController {
    constructor() {
        this.analyzeAnswer = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { problemId, userAnswer, aiProvider } = req.body;
            if (!problemId || !userAnswer) {
                throw new errors_1.ValidationError('problemId and userAnswer are required');
            }
            // Check problem ownership
            const problem = await problem_repository_1.problemRepository.findById(problemId);
            if (!problem) {
                throw new errors_1.NotFoundError('Problem');
            }
            if (problem.userId.toString() !== req.userId) {
                throw new errors_1.ValidationError('Unauthorized');
            }
            const analysis = await ai_service_1.aiService.analyzeAnswer(problemId, userAnswer, aiProvider);
            res.json((0, response_1.successResponse)('Answer analyzed', analysis));
        });
        this.getFeedback = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { problemId } = req.params;
            const problem = await problem_repository_1.problemRepository.findById(problemId);
            if (!problem) {
                throw new errors_1.NotFoundError('Problem');
            }
            if (problem.userId.toString() !== req.userId) {
                throw new errors_1.ValidationError('Unauthorized');
            }
            if (!problem.aiAnalysis) {
                throw new errors_1.ValidationError('Problem has not been analyzed yet');
            }
            const feedback = await ai_service_1.aiService.generateFeedback(problemId, problem.aiAnalysis);
            await problem_repository_1.problemRepository.update(problemId, { feedback });
            res.json((0, response_1.successResponse)('Feedback generated', feedback));
        });
        this.getStudyRecommendations = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const recommendations = await ai_service_1.aiService.generateStudyRecommendations(req.userId);
            res.json((0, response_1.successResponse)('Study recommendations generated', recommendations));
        });
        this.getSuggestedProblems = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { topic } = req.query;
            if (!topic) {
                throw new errors_1.ValidationError('topic query parameter is required');
            }
            // Get problems matching the topic (simplified - in production, use search engine)
            const { problems } = await problem_repository_1.problemRepository.findByUserId(req.userId, 1, 5);
            const filtered = problems.filter((p) => p.aiAnalysis?.suggestedTopics.includes(topic) ||
                p.aiAnalysis?.weakAreas.includes(topic));
            res.json((0, response_1.successResponse)('Suggested problems retrieved', filtered));
        });
    }
}
exports.AIController = AIController;
exports.aiController = new AIController();
//# sourceMappingURL=ai.controller.js.map