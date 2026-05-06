type RateLimitRequest = {
    userId?: string;
    ip?: string;
};
export declare const createRateLimiter: (windowMs?: number, maxRequests?: number, keyGenerator?: (req: RateLimitRequest) => string) => import("express-rate-limit").RateLimitRequestHandler;
export declare const authRateLimiter: import("express-rate-limit").RateLimitRequestHandler;
export declare const apiRateLimiter: import("express-rate-limit").RateLimitRequestHandler;
export declare const ocrRateLimiter: import("express-rate-limit").RateLimitRequestHandler;
export declare const aiRateLimiter: import("express-rate-limit").RateLimitRequestHandler;
export {};
//# sourceMappingURL=rateLimiter.d.ts.map