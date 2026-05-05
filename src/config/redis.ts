import { createClient, RedisClientType } from 'redis';
import config from './index';
import logger from './logger';

let redisClient: RedisClientType | null = null;

export const initializeRedis = async (): Promise<RedisClientType> => {
  try {
    redisClient = createClient({
      password: config.redis.password,
      socket: {
        host: config.redis.host,
        port: config.redis.port,
        reconnectStrategy: (retries) => Math.min(retries * 50, 500),
      },
    }) as RedisClientType;

    redisClient.on('error', (error) => logger.error('Redis error', error));
    redisClient.on('connect', () => logger.info('Redis connected'));

    await redisClient.connect();
    logger.info('Redis connection established');

    return redisClient;
  } catch (error) {
    logger.error('Failed to initialize Redis', error);
    throw error;
  }
};

export const getRedisClient = (): RedisClientType => {
  if (!redisClient) {
    throw new Error('Redis client not initialized');
  }
  return redisClient;
};

export const closeRedis = async (): Promise<void> => {
  if (redisClient) {
    await redisClient.quit();
    logger.info('Redis connection closed');
  }
};

export default { initializeRedis, getRedisClient, closeRedis };
