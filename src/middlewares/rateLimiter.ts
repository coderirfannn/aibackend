import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedisClient } from '../config/redis';
import config from '../config';

// Generic rate limiter
export const createRateLimiter = (
  windowMs: number = config.rateLimit.windowMs,
  maxRequests: number = config.rateLimit.maxRequests,
  keyGenerator?: (req: any) => string
) => {
  return rateLimit({
    store: new RedisStore({
      sendCommand: async (...args: string[]) => {
        return (getRedisClient() as any).sendCommand(args);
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

// Auth-specific rate limiter
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: 'Too many login attempts, please try again after 15 minutes.',
  skipSuccessfulRequests: true,
});

// API rate limiter (per user)
export const apiRateLimiter = createRateLimiter(
  config.rateLimit.windowMs,
  config.rateLimit.maxRequests,
  (req) => req.userId || req.ip || 'anonymous'
);

// OCR rate limiter (stricter)
export const ocrRateLimiter = createRateLimiter(60 * 60 * 1000, 20, (req) => req.userId || req.ip || 'anonymous');

// AI analysis rate limiter (stricter)
export const aiRateLimiter = createRateLimiter(60 * 60 * 1000, 30, (req) => req.userId || req.ip || 'anonymous');
