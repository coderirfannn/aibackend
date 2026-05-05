import { Queue, Worker } from 'bullmq';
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
export declare const ocrQueue: Queue<OCRJobData, any, string, OCRJobData, any, string>;
export declare const ocrWorker: Worker<OCRJobData, any, string>;
export declare const aiQueue: Queue<AIJobData, any, string, AIJobData, any, string>;
export declare const aiWorker: Worker<AIJobData, any, string>;
export declare const addOCRJob: (data: OCRJobData, priority?: number) => Promise<import("bullmq").Job<OCRJobData, any, string>>;
export declare const addAIJob: (data: AIJobData, priority?: number) => Promise<import("bullmq").Job<AIJobData, any, string>>;
export declare const getJobStatus: (queueName: "ocr" | "ai-analysis", jobId: string) => Promise<{
    id: string | undefined;
    state: import("bullmq").JobState | "unknown";
    progress: import("bullmq").JobProgress;
    data: OCRJobData | AIJobData;
    result: any;
    failedReason: string;
} | null>;
export declare const initializeQueues: () => Promise<void>;
export declare const closeQueues: () => Promise<void>;
//# sourceMappingURL=jobQueue.d.ts.map