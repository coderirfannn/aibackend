"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalysisResult = void 0;
const mongoose_1 = require("mongoose");
const analysisResultSchema = new mongoose_1.Schema({
    problemId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Problem',
        required: true,
    },
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    mistakeType: {
        type: String,
        required: true,
    },
    mistakeDescription: {
        type: String,
        required: true,
    },
    confidence: {
        type: Number,
        required: true,
        min: 0,
        max: 1,
    },
    conceptsInvolved: [String],
    relatedTopics: [String],
    recommendedResources: [
        {
            type: String,
            title: String,
            url: String,
        },
    ],
    practiceProblems: [
        {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: 'Problem',
        },
    ],
}, { timestamps: true });
// Indexes
analysisResultSchema.index({ userId: 1, createdAt: -1 });
analysisResultSchema.index({ problemId: 1 });
analysisResultSchema.index({ mistakeType: 1 });
exports.AnalysisResult = (0, mongoose_1.model)('AnalysisResult', analysisResultSchema);
//# sourceMappingURL=AnalysisResult.js.map