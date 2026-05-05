"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sleep = exports.withTimeout = exports.retryWithExponentialBackoff = void 0;
const logger_1 = __importDefault(require("../config/logger"));
const retryWithExponentialBackoff = async (fn, maxRetries = 3, initialDelay = 1000) => {
    let lastError = null;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            return await fn();
        }
        catch (error) {
            lastError = error;
            if (attempt < maxRetries - 1) {
                const delay = initialDelay * Math.pow(2, attempt);
                logger_1.default.warn(`Attempt ${attempt + 1} failed, retrying in ${delay}ms`, {
                    error: lastError.message,
                });
                await new Promise((resolve) => setTimeout(resolve, delay));
            }
        }
    }
    throw lastError;
};
exports.retryWithExponentialBackoff = retryWithExponentialBackoff;
const withTimeout = async (promise, timeoutMs, timeoutMessage = 'Operation timed out') => {
    return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs)),
    ]);
};
exports.withTimeout = withTimeout;
const sleep = (ms) => {
    return new Promise((resolve) => setTimeout(resolve, ms));
};
exports.sleep = sleep;
//# sourceMappingURL=asyncUtils.js.map