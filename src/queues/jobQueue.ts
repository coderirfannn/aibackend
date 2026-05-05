import { Queue, Worker, QueueOptions } from 'bullmq';
import { getRedisClient } from '../config/redis';
import logger from '../config/logger';
import { aiService } from '../features/ai/ai.service';
import { ocrService } from '../features/ocr/ocr.service';
import { problemRepository } from '../features/ocr/problem.repository';

export interface OCRJobData {
  imagePath: string;
  problemId: string;
  userId: string;
}

export interface AIJobData {
  problemId: string;
  userAnswer: string;
  userId: string;
  aiProvider?: string;
}

const queueOptions: QueueOptions = {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
};

// OCR Queue
export const ocrQueue = new Queue<OCRJobData>('ocr', queueOptions);

export const ocrWorker = new Worker<OCRJobData>(
  'ocr',
  async (job) => {
    logger.info(`Processing OCR job ${job.id}`);

    try {
      const { imagePath, problemId } = job.data;

      // Extract text
      const text = await ocrService.extractTextFromImage(imagePath);

      // Update problem
      await problemRepository.update(problemId, {
        ocrText: text,
      });

      logger.info(`OCR job completed: ${job.id}`);
      return { success: true, text };
    } catch (error) {
      logger.error(`OCR job failed: ${job.id}`, error);
      throw error;
    }
  },
  {
    ...queueOptions,
    concurrency: 3,
  }
);

// AI Analysis Queue
export const aiQueue = new Queue<AIJobData>('ai-analysis', queueOptions);

export const aiWorker = new Worker<AIJobData>(
  'ai-analysis',
  async (job) => {
    logger.info(`Processing AI analysis job ${job.id}`);

    try {
      const { problemId, userAnswer, aiProvider } = job.data;

      // Analyze
      const analysis = await aiService.analyzeAnswer(problemId, userAnswer, aiProvider);

      // Generate feedback
      const feedback = await aiService.generateFeedback(problemId, analysis);

      // Update problem
      await problemRepository.update(problemId, {
        feedback,
      });

      logger.info(`AI analysis job completed: ${job.id}`);
      return { success: true, analysis, feedback };
    } catch (error) {
      logger.error(`AI analysis job failed: ${job.id}`, error);
      throw error;
    }
  },
  {
    ...queueOptions,
    concurrency: 5,
  }
);

// Event listeners
ocrWorker.on('completed', (job) => {
  logger.info(`OCR job completed: ${job.id}`);
});

ocrWorker.on('failed', (job, error) => {
  logger.error(`OCR job failed: ${job?.id} - ${error.message}`);
});

aiWorker.on('completed', (job) => {
  logger.info(`AI job completed: ${job.id}`);
});

aiWorker.on('failed', (job, error) => {
  logger.error(`AI job failed: ${job?.id} - ${error.message}`);
});

// Add jobs to queues
export const addOCRJob = async (data: OCRJobData, priority?: number) => {
  return await ocrQueue.add('extract-text', data, {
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

export const addAIJob = async (data: AIJobData, priority?: number) => {
  return await aiQueue.add('analyze', data, {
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

export const getJobStatus = async (queueName: 'ocr' | 'ai-analysis', jobId: string) => {
  const queue = queueName === 'ocr' ? ocrQueue : aiQueue;
  const job = await queue.getJob(jobId);
  if (!job) return null;

  return {
    id: job.id,
    state: await job.getState(),
    progress: job.progress,
    data: job.data,
    result: job.returnvalue,
    failedReason: job.failedReason,
  };
};

export const initializeQueues = async () => {
  logger.info('Initializing job queues');
  // Queues and workers are initialized when imported
  logger.info('Job queues initialized');
};

export const closeQueues = async () => {
  logger.info('Closing job queues');
  await ocrQueue.close();
  await aiQueue.close();
  await ocrWorker.close();
  await aiWorker.close();
  logger.info('Job queues closed');
};
