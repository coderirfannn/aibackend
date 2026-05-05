import { Request, Response } from 'express';
import { aiService } from './ai.service';
import { problemRepository } from '../ocr/problem.repository';
import { asyncHandler } from '../../middlewares/errorHandler';
import { successResponse } from '../../utils/response';
import { ValidationError, NotFoundError } from '../../utils/errors';
import logger from '../../config/logger';

export class AIController {
  analyzeAnswer = asyncHandler(async (req: Request, res: Response) => {
    const { problemId, userAnswer, aiProvider } = req.body;

    if (!problemId || !userAnswer) {
      throw new ValidationError('problemId and userAnswer are required');
    }

    // Check problem ownership
    const problem = await problemRepository.findById(problemId);
    if (!problem) {
      throw new NotFoundError('Problem');
    }

    if (problem.userId.toString() !== req.userId) {
      throw new ValidationError('Unauthorized');
    }

    const analysis = await aiService.analyzeAnswer(problemId, userAnswer, aiProvider);
    res.json(successResponse('Answer analyzed', analysis));
  });

  getFeedback = asyncHandler(async (req: Request, res: Response) => {
    const { problemId } = req.params;

    const problem = await problemRepository.findById(problemId);
    if (!problem) {
      throw new NotFoundError('Problem');
    }

    if (problem.userId.toString() !== req.userId) {
      throw new ValidationError('Unauthorized');
    }

    if (!problem.aiAnalysis) {
      throw new ValidationError('Problem has not been analyzed yet');
    }

    const feedback = await aiService.generateFeedback(problemId, problem.aiAnalysis);

    await problemRepository.update(problemId, { feedback });

    res.json(successResponse('Feedback generated', feedback));
  });

  getStudyRecommendations = asyncHandler(async (req: Request, res: Response) => {
    const recommendations = await aiService.generateStudyRecommendations(req.userId!);
    res.json(successResponse('Study recommendations generated', recommendations));
  });

  getSuggestedProblems = asyncHandler(async (req: Request, res: Response) => {
    const { topic } = req.query;

    if (!topic) {
      throw new ValidationError('topic query parameter is required');
    }

    // Get problems matching the topic (simplified - in production, use search engine)
    const { problems } = await problemRepository.findByUserId(req.userId!, 1, 5);
    const filtered = problems.filter(
      (p) =>
        p.aiAnalysis?.suggestedTopics.includes(topic as string) ||
        p.aiAnalysis?.weakAreas.includes(topic as string)
    );

    res.json(successResponse('Suggested problems retrieved', filtered));
  });
}

export const aiController = new AIController();
