import { AIProviderFactory, AIAnalysisResult } from './ai.provider';
import { problemRepository } from '../ocr/problem.repository';
import logger from '../../config/logger';
import { retryWithExponentialBackoff } from '../../utils/asyncUtils';

export class AIService {
  async analyzeAnswer(
    problemId: string,
    userAnswer: string,
    aiProvider?: string
  ): Promise<AIAnalysisResult> {
    try {
      // Get problem
      const problem = await problemRepository.findById(problemId);
      if (!problem) {
        throw new Error('Problem not found');
      }

      // Get AI provider
      const provider = AIProviderFactory.getProvider(aiProvider);
      logger.info(`Using AI provider: ${provider.getName()}`);

      // Analyze using AI
      const analysis = await provider.analyze(problem.ocrText, userAnswer);

      // Update problem with analysis
      await problemRepository.update(problemId, {
        userAnswer,
        aiAnalysis: analysis,
        solveAttempts: (problem.solveAttempts || 0) + 1,
      });

      logger.info(`Answer analyzed for problem ${problemId}`);

      return analysis;
    } catch (error) {
      logger.error('AI analysis error', error);
      throw error;
    }
  }

  async generateFeedback(
    problemId: string,
    analysis: AIAnalysisResult
  ): Promise<{
    feedback: string;
    learningPoints: string[];
    nextSteps: string[];
  }> {
    try {
      const problem = await problemRepository.findById(problemId);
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
    } catch (error) {
      logger.error('Feedback generation error', error);
      throw error;
    }
  }

  async generateStudyRecommendations(userId: string): Promise<{
    weakAreas: string[];
    recommendedTopics: string[];
    suggestedProblems: string[];
  }> {
    try {
      // Get user's recent problems
      const { problems } = await problemRepository.findByUserId(userId, 1, 50);

      // Aggregate weak areas
      const weakAreasMap = new Map<string, number>();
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

      const recommendedTopics = Array.from(
        new Set(
          problems
            .filter((p) => !p.aiAnalysis?.isCorrect)
            .flatMap((p) => p.aiAnalysis?.suggestedTopics || [])
        )
      ).slice(0, 5);

      return {
        weakAreas,
        recommendedTopics,
        suggestedProblems: problems.slice(0, 3).map((p) => p._id.toString()),
      };
    } catch (error) {
      logger.error('Study recommendations error', error);
      throw error;
    }
  }
}

export const aiService = new AIService();
