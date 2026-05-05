import { LearningSession, ILearningSession } from '../../database/models/LearningSession';
import { AnalysisResult, IAnalysisResult } from '../../database/models/AnalysisResult';
import { Problem } from '../../database/models/Problem';
import { Types } from 'mongoose';
import logger from '../../config/logger';

export class LearningSessionRepository {
  async create(userId: string, mode: string): Promise<ILearningSession> {
    try {
      const session = new LearningSession({
        userId,
        mode,
      });
      return await session.save();
    } catch (error) {
      logger.error('Error creating learning session', error);
      throw error;
    }
  }

  async findById(id: string): Promise<ILearningSession | null> {
    try {
      return await LearningSession.findById(id);
    } catch (error) {
      logger.error('Error finding learning session', error);
      return null;
    }
  }

  async findByUserId(userId: string, limit: number = 10): Promise<ILearningSession[]> {
    try {
      return await LearningSession.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit);
    } catch (error) {
      logger.error('Error finding learning sessions', error);
      throw error;
    }
  }

  async endSession(sessionId: string, correctCount: number, problemCount: number): Promise<void> {
    try {
      const accuracy = problemCount > 0 ? (correctCount / problemCount) * 100 : 0;
      const session = await LearningSession.findById(sessionId);
      if (session) {
        const duration = Math.floor((Date.now() - session.startTime.getTime()) / 1000);
        await LearningSession.updateOne(
          { _id: sessionId },
          {
            endTime: new Date(),
            totalDuration: duration,
            problemCount,
            correctCount,
            accuracy,
            isCompleted: true,
          }
        );
      }
    } catch (error) {
      logger.error('Error ending learning session', error);
      throw error;
    }
  }

  async updateWeakAreas(
    sessionId: string,
    weakAreas: Array<{ area: string; frequency: number }>
  ): Promise<void> {
    try {
      await LearningSession.updateOne(
        { _id: sessionId },
        {
          weakAreas: weakAreas.map((wa) => ({
            area: wa.area,
            frequency: wa.frequency,
            lastOccurred: new Date(),
          })),
        }
      );
    } catch (error) {
      logger.error('Error updating weak areas', error);
      throw error;
    }
  }
}

export const learningSessionRepository = new LearningSessionRepository();

export class AnalysisResultRepository {
  async create(data: Partial<IAnalysisResult>): Promise<IAnalysisResult> {
    try {
      const result = new AnalysisResult(data);
      return await result.save();
    } catch (error) {
      logger.error('Error creating analysis result', error);
      throw error;
    }
  }

  async findByProblemId(problemId: string): Promise<IAnalysisResult | null> {
    try {
      return await AnalysisResult.findOne({ problemId });
    } catch (error) {
      logger.error('Error finding analysis result', error);
      return null;
    }
  }

  async findByUserId(userId: string, limit: number = 20): Promise<IAnalysisResult[]> {
    try {
      return await AnalysisResult.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('problemId')
        .populate('practiceProblems');
    } catch (error) {
      logger.error('Error finding analysis results', error);
      throw error;
    }
  }

  async getMistakeFrequency(userId: string): Promise<Record<string, number>> {
    try {
      const results = await AnalysisResult.find({ userId });
      const frequency: Record<string, number> = {};

      results.forEach((r) => {
        if (r.mistakeType) {
          frequency[r.mistakeType] = (frequency[r.mistakeType] || 0) + 1;
        }
      });

      return frequency;
    } catch (error) {
      logger.error('Error getting mistake frequency', error);
      throw error;
    }
  }

  async getConceptMastery(userId: string): Promise<Record<string, { correct: number; total: number; percentage: number }>> {
    try {
      const results = await AnalysisResult.find({ userId });
      const mastery: Record<string, { correct: number; total: number }> = {};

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
      const masteryWithPercentage: Record<string, { correct: number; total: number; percentage: number }> = {};
      Object.entries(mastery).forEach(([concept, data]) => {
        masteryWithPercentage[concept] = {
          ...data,
          percentage: (data.correct / data.total) * 100,
        };
      });

      return masteryWithPercentage;
    } catch (error) {
      logger.error('Error getting concept mastery', error);
      throw error;
    }
  }
}

export const analysisResultRepository = new AnalysisResultRepository();
