"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analysisController = exports.AnalysisController = void 0;
const analysis_service_1 = require("./analysis.service");
const errorHandler_1 = require("../../middlewares/errorHandler");
const response_1 = require("../../utils/response");
const errors_1 = require("../../utils/errors");
class AnalysisController {
    constructor() {
        this.startSession = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { mode } = req.body;
            if (!mode || !['learn', 'exam', 'code'].includes(mode)) {
                throw new errors_1.ValidationError('Valid mode is required: learn, exam, or code');
            }
            const session = await analysis_service_1.analysisService.startLearningSession(req.userId, mode);
            res.status(201).json((0, response_1.successResponse)('Learning session started', session, 201));
        });
        this.endSession = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { sessionId } = req.body;
            if (!sessionId) {
                throw new errors_1.ValidationError('sessionId is required');
            }
            const result = await analysis_service_1.analysisService.endLearningSession(sessionId);
            res.json((0, response_1.successResponse)('Learning session ended', result));
        });
        this.getMistakeAnalysis = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const analysis = await analysis_service_1.analysisService.getMistakeAnalysis(req.userId);
            res.json((0, response_1.successResponse)('Mistake analysis retrieved', analysis));
        });
        this.getDetailedAnalysis = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const analysis = await analysis_service_1.analysisService.getDetailedAnalysis(req.userId);
            res.json((0, response_1.successResponse)('Detailed analysis retrieved', analysis));
        });
        this.recordMistake = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { problemId, mistakeType, mistakeDescription, confidence } = req.body;
            if (!problemId || !mistakeType || confidence === undefined) {
                throw new errors_1.ValidationError('problemId, mistakeType, and confidence are required');
            }
            if (confidence < 0 || confidence > 1) {
                throw new errors_1.ValidationError('confidence must be between 0 and 1');
            }
            const result = await analysis_service_1.analysisService.recordMistake(problemId, req.userId, mistakeType, mistakeDescription || '', confidence);
            res.status(201).json((0, response_1.successResponse)('Mistake recorded', result, 201));
        });
    }
}
exports.AnalysisController = AnalysisController;
exports.analysisController = new AnalysisController();
//# sourceMappingURL=analysis.controller.js.map