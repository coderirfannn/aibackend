import { RedisClientType } from 'redis';
export declare const initializeRedis: () => Promise<RedisClientType>;
export declare const getRedisClient: () => RedisClientType;
export declare const closeRedis: () => Promise<void>;
declare const _default: {
    initializeRedis: () => Promise<RedisClientType>;
    getRedisClient: () => RedisClientType;
    closeRedis: () => Promise<void>;
};
export default _default;
//# sourceMappingURL=redis.d.ts.map