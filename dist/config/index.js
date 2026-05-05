"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    // Server
    port: parseInt(process.env.PORT || '5000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    apiVersion: process.env.API_VERSION || 'v1',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    // Database
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/aisolver',
    mongoTestUri: process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/aisolver_test',
    // Redis
    redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        password: process.env.REDIS_PASSWORD || undefined,
    },
    // JWT
    jwt: {
        secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret-change-in-production',
        expiresIn: process.env.JWT_EXPIRY || '15m',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
    },
    // AI Providers
    ai: {
        provider: process.env.AI_PROVIDER || 'gemini',
        openaiKey: process.env.OPENAI_API_KEY,
        geminiKey: process.env.GEMINI_API_KEY,
        grokKey: process.env.GROK_API_KEY,
    },
    // OCR
    ocr: {
        provider: process.env.OCR_PROVIDER || 'tesseract',
        timeout: parseInt(process.env.OCR_TIMEOUT || '30000', 10),
    },
    // Rate Limiting
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    },
    // File Upload
    upload: {
        maxSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
        directory: process.env.UPLOAD_DIR || './uploads',
        allowedMimeTypes: (process.env.ALLOWED_MIME_TYPES || 'image/jpeg,image/png,image/webp').split(','),
    },
    // Logging
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        directory: process.env.LOG_DIR || './logs',
    },
    // Sentry
    sentry: {
        dsn: process.env.SENTRY_DSN,
    },
    // Feature Flags
    isDevelopment: process.env.NODE_ENV === 'development',
    isProduction: process.env.NODE_ENV === 'production',
    isTest: process.env.NODE_ENV === 'test',
};
exports.default = exports.config;
//# sourceMappingURL=index.js.map