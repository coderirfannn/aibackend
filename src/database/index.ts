import mongoose, { ConnectOptions } from 'mongoose';
import config from '../config';
import logger from '../config/logger';

export const connectDatabase = async (): Promise<void> => {
  try {
    const mongoUri = config.isTest ? config.mongoTestUri : config.mongoUri;

    const options: ConnectOptions = {
      retryWrites: true,
      w: 'majority',
    };

    await mongoose.connect(mongoUri, options);
    logger.info(`MongoDB connected: ${mongoUri}`);

    // Enable query logging in development
    if (config.isDevelopment) {
      mongoose.set('debug', (collectionName, method, query) => {
        logger.debug(`${collectionName}.${method}`, JSON.stringify(query));
      });
    }
  } catch (error) {
    logger.error('MongoDB connection failed', error);
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected');
  } catch (error) {
    logger.error('MongoDB disconnection failed', error);
    throw error;
  }
};

export default { connectDatabase, disconnectDatabase };
