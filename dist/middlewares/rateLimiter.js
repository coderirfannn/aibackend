"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiRateLimiter = exports.ocrRateLimiter = exports.apiRateLimiter = exports.authRateLimiter = exports.createRateLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const rate_limit_redis_1 = __importDefault(require("rate-limit-redis"));
const redis_1 = require("../config/redis");
const config_1 = __importDefault(require("../config"));
// Generic rate limiter
const createRateLimiter = (windowMs = config_1.default.rateLimit.windowMs, maxRequests = config_1.default.rateLimit.maxRequests, keyGenerator) => {
    return (0, express_rate_limit_1.default)({
        store: new rate_limit_redis_1.default({
            sendCommand: async (...args) => {
                return (0, redis_1.getRedisClient)().sendCommand(args);
            },
            prefix: 'rl:',
        }),
        windowMs,
        max: maxRequests,
        keyGenerator: keyGenerator || ((req) => req.userId || req.ip || 'anonymous'),
        message: 'Too many requests from this account, please try again later.',
        standardHeaders: true,
        legacyHeaders: false,
    });
};
exports.createRateLimiter = createRateLimiter;
// Auth-specific rate limiter
exports.authRateLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts
    message: 'Too many login attempts, please try again after 15 minutes.',
    skipSuccessfulRequests: true,
});
// API rate limiter (per user)
exports.apiRateLimiter = (0, exports.createRateLimiter)(config_1.default.rateLimit.windowMs, config_1.default.rateLimit.maxRequests, (req) => req.userId || req.ip || 'anonymous');
// OCR rate limiter (stricter)
exports.ocrRateLimiter = (0, exports.createRateLimiter)(60 * 60 * 1000, 20, (req) => req.userId || req.ip || 'anonymous');
// AI analysis rate limiter (stricter)
exports.aiRateLimiter = (0, exports.createRateLimiter)(60 * 60 * 1000, 30, (req) => req.userId || req.ip || 'anonymous');
//# sourceMappingURL=rateLimiter.js.map