"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.problemRepository = exports.ProblemRepository = void 0;
const Problem_1 = require("../../database/models/Problem");
const mongoose_1 = require("mongoose");
const logger_1 = __importDefault(require("../../config/logger"));
class ProblemRepository {
    async create(data) {
        try {
            const problem = new Problem_1.Problem(data);
            return await problem.save();
        }
        catch (error) {
            logger_1.default.error('Error creating problem', error);
            throw error;
        }
    }
    async findById(id) {
        try {
            return await Problem_1.Problem.findById(id);
        }
        catch (error) {
            logger_1.default.error('Error finding problem', error);
            return null;
        }
    }
    async findByUserId(userId, page = 1, limit = 10) {
        try {
            const skip = (page - 1) * limit;
            const problems = await Problem_1.Problem.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit);
            const total = await Problem_1.Problem.countDocuments({ userId });
            return { problems, total };
        }
        catch (error) {
            logger_1.default.error('Error finding problems by user', error);
            throw error;
        }
    }
    async findByUserIdAndMode(userId, mode, page = 1, limit = 10) {
        try {
            const skip = (page - 1) * limit;
            const problems = await Problem_1.Problem.find({ userId, mode })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit);
            const total = await Problem_1.Problem.countDocuments({ userId, mode });
            return { problems, total };
        }
        catch (error) {
            logger_1.default.error('Error finding problems by user and mode', error);
            throw error;
        }
    }
    async update(id, data) {
        try {
            return await Problem_1.Problem.findByIdAndUpdate(id, data, { new: true });
        }
        catch (error) {
            logger_1.default.error('Error updating problem', error);
            throw error;
        }
    }
    async delete(id) {
        try {
            await Problem_1.Problem.deleteOne({ _id: id });
        }
        catch (error) {
            logger_1.default.error('Error deleting problem', error);
            throw error;
        }
    }
    async getStatistics(userId) {
        try {
            const total = await Problem_1.Problem.countDocuments({ userId });
            const byMode = await Problem_1.Problem.collection.aggregate([
                { $match: { userId: new mongoose_1.Types.ObjectId(userId) } },
                { $group: { _id: '$mode', count: { $sum: 1 } } },
            ]).toArray();
            const byDifficulty = await Problem_1.Problem.collection.aggregate([
                { $match: { userId: new mongoose_1.Types.ObjectId(userId) } },
                { $group: { _id: '$difficulty', count: { $sum: 1 } } },
            ]).toArray();
            const correctCount = await Problem_1.Problem.countDocuments({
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
        }
        catch (error) {
            logger_1.default.error('Error getting statistics', error);
            throw error;
        }
    }
}
exports.ProblemRepository = ProblemRepository;
exports.problemRepository = new ProblemRepository();
//# sourceMappingURL=problem.repository.js.map