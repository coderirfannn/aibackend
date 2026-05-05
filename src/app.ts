import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import config from './config';
import logger from './config/logger';
import { errorHandler, asyncHandler } from './middlewares/errorHandler';
import { authenticate, authorize, optional } from './middlewares/auth';
import { apiRateLimiter, authRateLimiter, ocrRateLimiter, aiRateLimiter } from './middlewares/rateLimiter';
import { successResponse } from './utils/response';

// Import routes
import { authRoutes, authController } from './features/auth/auth.controller';
import { ocrController, ocrUpload } from './features/ocr/ocr.controller';
import { aiController } from './features/ai/ai.controller';
import { analysisController } from './features/analysis/analysis.controller';
import { userController } from './features/user/user.controller';

export const createApp = (): Express => {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors({
    origin: config.frontendUrl,
    credentials: true,
  }));

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // Serve uploads
  app.use('/uploads', express.static(config.upload.directory));

  // Health check
  app.get('/health', (req: Request, res: Response) => {
    res.json(successResponse('Server is running', { timestamp: new Date() }));
  });

  // API version prefix
  const apiPrefix = `/api/${config.apiVersion}`;

  // ==================== AUTH ROUTES ====================
  const authRouter = express.Router();

  authRouter.post(
    '/register',
    authRateLimiter,
    ...authRoutes.register
  );

  authRouter.post(
    '/login',
    authRateLimiter,
    ...authRoutes.login
  );

  authRouter.post(
    '/refresh-token',
    ...authRoutes.refreshToken
  );

  authRouter.post(
    '/logout',
    authenticate,
    ...authRoutes.logout
  );

  authRouter.post(
    '/logout-all',
    authenticate,
    ...authRoutes.logoutAll
  );

  app.use(`${apiPrefix}/auth`, authRouter);

  // ==================== OCR ROUTES ====================
  const ocrRouter = express.Router();

  ocrRouter.post(
    '/upload',
    authenticate,
    ocrRateLimiter,
    ocrUpload.single('image'),
    ocrController.uploadAndExtract
  );

  ocrRouter.get(
    '/problems/:problemId',
    authenticate,
    ocrController.getProblemById
  );

  ocrRouter.get(
    '/problems',
    authenticate,
    ocrController.getUserProblems
  );

  ocrRouter.get(
    '/problems/mode/:mode',
    authenticate,
    ocrController.getProblemsByMode
  );

  ocrRouter.get(
    '/statistics',
    authenticate,
    ocrController.getStatistics
  );

  ocrRouter.delete(
    '/problems/:problemId',
    authenticate,
    ocrController.deleteProblem
  );

  app.use(`${apiPrefix}/ocr`, ocrRouter);

  // ==================== AI ROUTES ====================
  const aiRouter = express.Router();

  aiRouter.post(
    '/analyze',
    authenticate,
    aiRateLimiter,
    aiController.analyzeAnswer
  );

  aiRouter.get(
    '/feedback/:problemId',
    authenticate,
    aiController.getFeedback
  );

  aiRouter.get(
    '/recommendations',
    authenticate,
    aiController.getStudyRecommendations
  );

  aiRouter.get(
    '/suggested-problems',
    authenticate,
    aiController.getSuggestedProblems
  );

  app.use(`${apiPrefix}/ai`, aiRouter);

  // ==================== ANALYSIS ROUTES ====================
  const analysisRouter = express.Router();

  analysisRouter.post(
    '/session/start',
    authenticate,
    analysisController.startSession
  );

  analysisRouter.post(
    '/session/end',
    authenticate,
    analysisController.endSession
  );

  analysisRouter.get(
    '/mistakes',
    authenticate,
    analysisController.getMistakeAnalysis
  );

  analysisRouter.get(
    '/detailed',
    authenticate,
    analysisController.getDetailedAnalysis
  );

  analysisRouter.post(
    '/mistake/record',
    authenticate,
    analysisController.recordMistake
  );

  app.use(`${apiPrefix}/analysis`, analysisRouter);

  // ==================== USER ROUTES ====================
  const userRouter = express.Router();

  userRouter.get(
    '/profile',
    authenticate,
    userController.getProfile
  );

  userRouter.put(
    '/profile',
    authenticate,
    userController.updateProfile
  );

  userRouter.put(
    '/preferences',
    authenticate,
    userController.updatePreferences
  );

  userRouter.post(
    '/change-password',
    authenticate,
    userController.changePassword
  );

  userRouter.get(
    '/stats',
    authenticate,
    userController.getStats
  );

  userRouter.delete(
    '/account',
    authenticate,
    userController.deleteAccount
  );

  app.use(`${apiPrefix}/user`, userRouter);

  // ==================== ERROR HANDLING ====================
  // 404 handler
  app.use((req: Request, res: Response) => {
    res.status(404).json(successResponse('Route not found', null, 404));
  });

  // Global error handler
  app.use(errorHandler);

  return app;
};

export default createApp;
