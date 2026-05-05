"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const config_1 = __importDefault(require("./config"));
const errorHandler_1 = require("./middlewares/errorHandler");
const auth_1 = require("./middlewares/auth");
const rateLimiter_1 = require("./middlewares/rateLimiter");
const response_1 = require("./utils/response");
// Import routes
const auth_controller_1 = require("./features/auth/auth.controller");
const ocr_controller_1 = require("./features/ocr/ocr.controller");
const ai_controller_1 = require("./features/ai/ai.controller");
const analysis_controller_1 = require("./features/analysis/analysis.controller");
const user_controller_1 = require("./features/user/user.controller");
const createApp = () => {
    const app = (0, express_1.default)();
    // Security middleware
    app.use((0, helmet_1.default)());
    app.use((0, cors_1.default)({
        origin: config_1.default.frontendUrl,
        credentials: true,
    }));
    // Body parsing middleware
    app.use(express_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ limit: '10mb', extended: true }));
    // Serve uploads
    app.use('/uploads', express_1.default.static(config_1.default.upload.directory));
    // Health check
    app.get('/health', (req, res) => {
        res.json((0, response_1.successResponse)('Server is running', { timestamp: new Date() }));
    });
    // API version prefix
    const apiPrefix = `/api/${config_1.default.apiVersion}`;
    // ==================== AUTH ROUTES ====================
    const authRouter = express_1.default.Router();
    authRouter.post('/register', rateLimiter_1.authRateLimiter, ...auth_controller_1.authRoutes.register);
    authRouter.post('/login', rateLimiter_1.authRateLimiter, ...auth_controller_1.authRoutes.login);
    authRouter.post('/refresh-token', ...auth_controller_1.authRoutes.refreshToken);
    authRouter.post('/logout', auth_1.authenticate, ...auth_controller_1.authRoutes.logout);
    authRouter.post('/logout-all', auth_1.authenticate, ...auth_controller_1.authRoutes.logoutAll);
    app.use(`${apiPrefix}/auth`, authRouter);
    // ==================== OCR ROUTES ====================
    const ocrRouter = express_1.default.Router();
    ocrRouter.post('/upload', auth_1.authenticate, rateLimiter_1.ocrRateLimiter, ocr_controller_1.ocrUpload.single('image'), ocr_controller_1.ocrController.uploadAndExtract);
    ocrRouter.get('/problems/:problemId', auth_1.authenticate, ocr_controller_1.ocrController.getProblemById);
    ocrRouter.get('/problems', auth_1.authenticate, ocr_controller_1.ocrController.getUserProblems);
    ocrRouter.get('/problems/mode/:mode', auth_1.authenticate, ocr_controller_1.ocrController.getProblemsByMode);
    ocrRouter.get('/statistics', auth_1.authenticate, ocr_controller_1.ocrController.getStatistics);
    ocrRouter.delete('/problems/:problemId', auth_1.authenticate, ocr_controller_1.ocrController.deleteProblem);
    app.use(`${apiPrefix}/ocr`, ocrRouter);
    // ==================== AI ROUTES ====================
    const aiRouter = express_1.default.Router();
    aiRouter.post('/analyze', auth_1.authenticate, rateLimiter_1.aiRateLimiter, ai_controller_1.aiController.analyzeAnswer);
    aiRouter.get('/feedback/:problemId', auth_1.authenticate, ai_controller_1.aiController.getFeedback);
    aiRouter.get('/recommendations', auth_1.authenticate, ai_controller_1.aiController.getStudyRecommendations);
    aiRouter.get('/suggested-problems', auth_1.authenticate, ai_controller_1.aiController.getSuggestedProblems);
    app.use(`${apiPrefix}/ai`, aiRouter);
    // ==================== ANALYSIS ROUTES ====================
    const analysisRouter = express_1.default.Router();
    analysisRouter.post('/session/start', auth_1.authenticate, analysis_controller_1.analysisController.startSession);
    analysisRouter.post('/session/end', auth_1.authenticate, analysis_controller_1.analysisController.endSession);
    analysisRouter.get('/mistakes', auth_1.authenticate, analysis_controller_1.analysisController.getMistakeAnalysis);
    analysisRouter.get('/detailed', auth_1.authenticate, analysis_controller_1.analysisController.getDetailedAnalysis);
    analysisRouter.post('/mistake/record', auth_1.authenticate, analysis_controller_1.analysisController.recordMistake);
    app.use(`${apiPrefix}/analysis`, analysisRouter);
    // ==================== USER ROUTES ====================
    const userRouter = express_1.default.Router();
    userRouter.get('/profile', auth_1.authenticate, user_controller_1.userController.getProfile);
    userRouter.put('/profile', auth_1.authenticate, user_controller_1.userController.updateProfile);
    userRouter.put('/preferences', auth_1.authenticate, user_controller_1.userController.updatePreferences);
    userRouter.post('/change-password', auth_1.authenticate, user_controller_1.userController.changePassword);
    userRouter.get('/stats', auth_1.authenticate, user_controller_1.userController.getStats);
    userRouter.delete('/account', auth_1.authenticate, user_controller_1.userController.deleteAccount);
    app.use(`${apiPrefix}/user`, userRouter);
    // ==================== ERROR HANDLING ====================
    // 404 handler
    app.use((req, res) => {
        res.status(404).json((0, response_1.successResponse)('Route not found', null, 404));
    });
    // Global error handler
    app.use(errorHandler_1.errorHandler);
    return app;
};
exports.createApp = createApp;
exports.default = exports.createApp;
//# sourceMappingURL=app.js.map