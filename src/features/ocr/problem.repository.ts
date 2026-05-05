import { Problem, IProblem } from '../../database/models/Problem';
import { Types } from 'mongoose';
import logger from '../../config/logger';

export class ProblemRepository {
  async create(data: Partial<IProblem>): Promise<IProblem> {
    try {
      const problem = new Problem(data);
      return await problem.save();
    } catch (error) {
      logger.error('Error creating problem', error);
      throw error;
    }
  }

  async findById(id: string): Promise<IProblem | null> {
    try {
      return await Problem.findById(id);
    } catch (error) {
      logger.error('Error finding problem', error);
      return null;
    }
  }

  async findByUserId(userId: string, page: number = 1, limit: number = 10): Promise<{
    problems: IProblem[];
    total: number;
  }> {
    try {
      const skip = (page - 1) * limit;
      const problems = await Problem.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit);
      const total = await Problem.countDocuments({ userId });
      return { problems, total };
    } catch (error) {
      logger.error('Error finding problems by user', error);
      throw error;
    }
  }

  async findByUserIdAndMode(
    userId: string,
    mode: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ problems: IProblem[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const problems = await Problem.find({ userId, mode })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
      const total = await Problem.countDocuments({ userId, mode });
      return { problems, total };
    } catch (error) {
      logger.error('Error finding problems by user and mode', error);
      throw error;
    }
  }

  async update(id: string, data: Partial<IProblem>): Promise<IProblem | null> {
    try {
      return await Problem.findByIdAndUpdate(id, data, { new: true });
    } catch (error) {
      logger.error('Error updating problem', error);
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await Problem.deleteOne({ _id: id });
    } catch (error) {
      logger.error('Error deleting problem', error);
      throw error;
    }
  }

  async getStatistics(userId: string): Promise<{
    total: number;
    byMode: Record<string, number>;
    byDifficulty: Record<string, number>;
    correctCount: number;
    accuracy: number;
  }> {
    try {
      const total = await Problem.countDocuments({ userId });
      const byMode = await Problem.collection.aggregate([
        { $match: { userId: new Types.ObjectId(userId) } },
        { $group: { _id: '$mode', count: { $sum: 1 } } },
      ]).toArray();

      const byDifficulty = await Problem.collection.aggregate([
        { $match: { userId: new Types.ObjectId(userId) } },
        { $group: { _id: '$difficulty', count: { $sum: 1 } } },
      ]).toArray();

      const correctCount = await Problem.countDocuments({
        userId,
        'aiAnalysis.isCorrect': true,
      });

      return {
        total,
        byMode: Object.fromEntries(byMode.map((item) => [item._id, item.count])),
        byDifficulty: Object.fromEntries(byDifficulty.map((item) => [item._id, item.count])),
        correctCount,
        accuracy: total > 0 ? (correctCount / total) * 100 : 0,
      };
    } catch (error) {
      logger.error('Error getting statistics', error);
      throw error;
    }
  }
}

export const problemRepository = new ProblemRepository();
