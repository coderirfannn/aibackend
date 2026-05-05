"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeQueues = exports.initializeQueues = exports.getJobStatus = exports.addAIJob = exports.addOCRJob = exports.aiWorker = exports.aiQueue = exports.ocrWorker = exports.ocrQueue = void 0;
const bullmq_1 = require("bullmq");
const logger_1 = __importDefault(require("../config/logger"));
const ai_service_1 = require("../features/ai/ai.service");
const ocr_service_1 = require("../features/ocr/ocr.service");
const problem_repository_1 = require("../features/ocr/problem.repository");
const queueOptions = {
    connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
    },
};
// OCR Queue
exports.ocrQueue = new bullmq_1.Queue('ocr', queueOptions);
exports.ocrWorker = new bullmq_1.Worker('ocr', async (job) => {
    logger_1.default.info(`Processing OCR job ${job.id}`);
    try {
        const { imagePath, problemId } = job.data;
        // Extract text
        const text = await ocr_service_1.ocrService.extractTextFromImage(imagePath);
        // Update problem
        await problem_repository_1.problemRepository.update(problemId, {
            ocrText: text,
        });
        logger_1.default.info(`OCR job completed: ${job.id}`);
        return { success: true, text };
    }
    catch (error) {
        logger_1.default.error(`OCR job failed: ${job.id}`, error);
        throw error;
    }
}, {
    ...queueOptions,
    concurrency: 3,
});
// AI Analysis Queue
exports.aiQueue = new bullmq_1.Queue('ai-analysis', queueOptions);
exports.aiWorker = new bullmq_1.Worker('ai-analysis', async (job) => {
    logger_1.default.info(`Processing AI analysis job ${job.id}`);
    try {
        const { problemId, userAnswer, aiProvider } = job.data;
        // Analyze
        const analysis = await ai_service_1.aiService.analyzeAnswer(problemId, userAnswer, aiProvider);
        // Generate feedback
        const feedback = await ai_service_1.aiService.generateFeedback(problemId, analysis);
        // Update problem
        await problem_repository_1.problemRepository.update(problemId, {
            feedback,
        });
        logger_1.default.info(`AI analysis job completed: ${job.id}`);
        return { success: true, analysis, feedback };
    }
    catch (error) {
        logger_1.default.error(`AI analysis job failed: ${job.id}`, error);
        throw error;
    }
}, {
    ...queueOptions,
    concurrency: 5,
});
// Event listeners
exports.ocrWorker.on('completed', (job) => {
    logger_1.default.info(`OCR job completed: ${job.id}`);
});
exports.ocrWorker.on('failed', (job, error) => {
    logger_1.default.error(`OCR job failed: ${job?.id} - ${error.message}`);
});
exports.aiWorker.on('completed', (job) => {
    logger_1.default.info(`AI job completed: ${job.id}`);
});
exports.aiWorker.on('failed', (job, error) => {
    logger_1.default.error(`AI job failed: ${job?.id} - ${error.message}`);
});
// Add jobs to queues
const addOCRJob = async (data, priority) => {
    return await exports.ocrQueue.add('extract-text', data, {
        attempts: 2,
        backoff: {
            type: 'exponential',
            delay: 2000,
        },
        removeOnComplete: true,
        removeOnFail: false,
        priority: priority || 1,
    });
};
exports.addOCRJob = addOCRJob;
const addAIJob = async (data, priority) => {
    return await exports.aiQueue.add('analyze', data, {
        attempts: 2,
        backoff: {
            type: 'exponential',
            delay: 2000,
        },
        removeOnComplete: true,
        removeOnFail: false,
        priority: priority || 1,
    });
};
exports.addAIJob = addAIJob;
const getJobStatus = async (queueName, jobId) => {
    const queue = queueName === 'ocr' ? exports.ocrQueue : exports.aiQueue;
    const job = await queue.getJob(jobId);
    if (!job)
        return null;
    return {
        id: job.id,
        state: await job.getState(),
        progress: job.progress,
        data: job.data,
        result: job.returnvalue,
        failedReason: job.failedReason,
    };
};
exports.getJobStatus = getJobStatus;
const initializeQueues = async () => {
    logger_1.default.info('Initializing job queues');
    // Queues and workers are initialized when imported
    logger_1.default.info('Job queues initialized');
};
exports.initializeQueues = initializeQueues;
const closeQueues = async () => {
    logger_1.default.info('Closing job queues');
    await exports.ocrQueue.close();
    await exports.aiQueue.close();
    await exports.ocrWorker.close();
    await exports.aiWorker.close();
    logger_1.default.info('Job queues closed');
};
exports.closeQueues = closeQueues;
//# sourceMappingURL=jobQueue.js.map