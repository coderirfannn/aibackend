import { Request, Response } from 'express';
import { analysisService } from './analysis.service';
import { asyncHandler } from '../../middlewares/errorHandler';
import { successResponse } from '../../utils/response';
import { ValidationError } from '../../utils/errors';

export class AnalysisController {
  startSession = asyncHandler(async (req: Request, res: Response) => {
    const { mode } = req.body;

    if (!mode || !['learn', 'exam', 'code'].includes(mode)) {
      throw new ValidationError('Valid mode is required: learn, exam, or code');
    }

    const session = await analysisService.startLearningSession(req.userId!, mode);
    res.status(201).json(successResponse('Learning session started', session, 201));
  });

  endSession = asyncHandler(async (req: Request, res: Response) => {
    const { sessionId } = req.body;

    if (!sessionId) {
      throw new ValidationError('sessionId is required');
    }

    const result = await analysisService.endLearningSession(sessionId);
    res.json(successResponse('Learning session ended', result));
  });

  getMistakeAnalysis = asyncHandler(async (req: Request, res: Response) => {
    const analysis = await analysisService.getMistakeAnalysis(req.userId!);
    res.json(successResponse('Mistake analysis retrieved', analysis));
  });

  getDetailedAnalysis = asyncHandler(async (req: Request, res: Response) => {
    const analysis = await analysisService.getDetailedAnalysis(req.userId!);
    res.json(successResponse('Detailed analysis retrieved', analysis));
  });

  recordMistake = asyncHandler(async (req: Request, res: Response) => {
    const { problemId, mistakeType, mistakeDescription, confidence } = req.body;

    if (!problemId || !mistakeType || confidence === undefined) {
      throw new ValidationError('problemId, mistakeType, and confidence are required');
    }

    if (confidence < 0 || confidence > 1) {
      throw new ValidationError('confidence must be between 0 and 1');
    }

    const result = await analysisService.recordMistake(
      problemId,
      req.userId!,
      mistakeType,
      mistakeDescription || '',
      confidence
    );

    res.status(201).json(successResponse('Mistake recorded', result, 201));
  });
}

export const analysisController = new AnalysisController();
