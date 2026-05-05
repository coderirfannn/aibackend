import { Types } from 'mongoose';
import { learningSessionRepository, analysisResultRepository } from './analysis.repository';
import { problemRepository } from '../ocr/problem.repository';
import logger from '../../config/logger';

export class AnalysisService {
  async startLearningSession(userId: string, mode: 'learn' | 'exam' | 'code') {
    try {
      const session = await learningSessionRepository.create(userId, mode);
      logger.info(`Learning session started: ${session._id}`);
      return session;
    } catch (error) {
      logger.error('Error starting learning session', error);
      throw error;
    }
  }

  async endLearningSession(sessionId: string) {
    try {
      const session = await learningSessionRepository.findById(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      // Get problems in session
      const { problems } = await problemRepository.findByUserIdAndMode(session.userId.toString(), session.mode);

      const correctCount = problems.filter((p) => p.aiAnalysis?.isCorrect).length;
      const problemCount = problems.length;

      await learningSessionRepository.endSession(sessionId, correctCount, problemCount);

      // Update weak areas
      const weakAreasMap = new Map<string, number>();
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

      await learningSessionRepository.updateWeakAreas(sessionId, weakAreas);

      logger.info(`Learning session ended: ${sessionId}`);

      return {
        sessionId,
        correctCount,
        problemCount,
        accuracy: ((correctCount / problemCount) * 100).toFixed(2),
        weakAreas,
      };
    } catch (error) {
      logger.error('Error ending learning session', error);
      throw error;
    }
  }

  async getMistakeAnalysis(userId: string) {
    try {
      const frequency = await analysisResultRepository.getMistakeFrequency(userId);
      const masteryByTopic = await analysisResultRepository.getConceptMastery(userId);

      return {
        mistakeFrequency: frequency,
        conceptMastery: masteryByTopic,
        topWeakAreas: Object.entries(masteryByTopic)
          .filter(([_, data]) => data.percentage < 70)
          .sort((a, b) => a[1].percentage - b[1].percentage)
          .slice(0, 5)
          .map(([concept, data]) => ({ concept, ...data })),
      };
    } catch (error) {
      logger.error('Error analyzing mistakes', error);
      throw error;
    }
  }

  async getDetailedAnalysis(userId: string) {
    try {
      const results = await analysisResultRepository.findByUserId(userId, 100);
      const sessions = await learningSessionRepository.findByUserId(userId, 10);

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
        topTopics: Array.from(
          new Set(results.flatMap((r) => r.conceptsInvolved))
        ).slice(0, 10),
        recommendedReview: results
          .filter((r) => r.confidence < 0.7)
          .slice(0, 5)
          .map((r) => ({ mistakeType: r.mistakeType, topics: r.relatedTopics })),
      };
    } catch (error) {
      logger.error('Error getting detailed analysis', error);
      throw error;
    }
  }

  async recordMistake(
    problemId: string,
    userId: string,
    mistakeType: string,
    mistakeDescription: string,
    confidence: number
  ) {
    try {
      const problem = await problemRepository.findById(problemId);
      if (!problem) {
        throw new Error('Problem not found');
      }

      const analysis = await analysisResultRepository.create({
        problemId: problem._id,
        userId: new Types.ObjectId(userId),
        mistakeType,
        mistakeDescription,
        confidence,
        conceptsInvolved: problem.aiAnalysis?.weakAreas || [],
        relatedTopics: problem.aiAnalysis?.suggestedTopics || [],
      });

      logger.info(`Mistake recorded: ${analysis._id}`);
      return analysis;
    } catch (error) {
      logger.error('Error recording mistake', error);
      throw error;
    }
  }
}

export const analysisService = new AnalysisService();
