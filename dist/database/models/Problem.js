"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Problem = void 0;
const mongoose_1 = require("mongoose");
const problemSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    imageUrl: {
        type: String,
        required: true,
    },
    imageS3Key: {
        type: String,
    },
    mode: {
        type: String,
        enum: ['learn', 'exam', 'code'],
        required: true,
    },
    subject: {
        type: String,
        required: true,
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium',
    },
    ocrText: {
        type: String,
        required: true,
    },
    userAnswer: {
        type: String,
    },
    aiAnalysis: {
        isCorrect: Boolean,
        confidence: Number,
        explanation: String,
        mistakeType: String,
        weakAreas: [String],
        suggestedTopics: [String],
    },
    feedback: {
        feedback: String,
        learningPoints: [String],
        nextSteps: [String],
    },
    solveAttempts: {
        type: Number,
        default: 1,
    },
    timeSpent: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });
// Indexes
problemSchema.index({ userId: 1, createdAt: -1 });
problemSchema.index({ userId: 1, mode: 1 });
problemSchema.index({ subject: 1 });
problemSchema.index({ difficulty: 1 });
exports.Problem = (0, mongoose_1.model)('Problem', problemSchema);
//# sourceMappingURL=Problem.js.map