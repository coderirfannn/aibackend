"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LearningSession = void 0;
const mongoose_1 = require("mongoose");
const learningSessionSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    mode: {
        type: String,
        enum: ['learn', 'exam', 'code'],
        required: true,
    },
    startTime: {
        type: Date,
        default: Date.now,
    },
    endTime: {
        type: Date,
    },
    totalDuration: {
        type: Number,
        default: 0,
    },
    problemCount: {
        type: Number,
        default: 0,
    },
    correctCount: {
        type: Number,
        default: 0,
    },
    accuracy: {
        type: Number,
        default: 0,
    },
    weakAreas: [
        {
            area: String,
            frequency: Number,
            lastOccurred: Date,
        },
    ],
    isCompleted: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
// Indexes
learningSessionSchema.index({ userId: 1, createdAt: -1 });
learningSessionSchema.index({ isCompleted: 1 });
exports.LearningSession = (0, mongoose_1.model)('LearningSession', learningSessionSchema);
//# sourceMappingURL=LearningSession.js.map