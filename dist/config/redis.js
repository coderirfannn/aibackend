"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeRedis = exports.getRedisClient = exports.initializeRedis = void 0;
const redis_1 = require("redis");
const index_1 = __importDefault(require("./index"));
const logger_1 = __importDefault(require("./logger"));
let redisClient = null;
const initializeRedis = async () => {
    try {
        redisClient = (0, redis_1.createClient)({
            password: index_1.default.redis.password,
            socket: {
                host: index_1.default.redis.host,
                port: index_1.default.redis.port,
                reconnectStrategy: (retries) => Math.min(retries * 50, 500),
            },
        });
        redisClient.on('error', (error) => logger_1.default.error('Redis error', error));
        redisClient.on('connect', () => logger_1.default.info('Redis connected'));
        await redisClient.connect();
        logger_1.default.info('Redis connection established');
        return redisClient;
    }
    catch (error) {
        logger_1.default.error('Failed to initialize Redis', error);
        throw error;
    }
};
exports.initializeRedis = initializeRedis;
const getRedisClient = () => {
    if (!redisClient) {
        throw new Error('Redis client not initialized');
    }
    return redisClient;
};
exports.getRedisClient = getRedisClient;
const closeRedis = async () => {
    if (redisClient) {
        await redisClient.quit();
        logger_1.default.info('Redis connection closed');
    }
};
exports.closeRedis = closeRedis;
exports.default = { initializeRedis: exports.initializeRedis, getRedisClient: exports.getRedisClient, closeRedis: exports.closeRedis };
//# sourceMappingURL=redis.js.map