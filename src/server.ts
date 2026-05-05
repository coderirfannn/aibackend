import config from './config';
import logger from './config/logger';
import { connectDatabase, disconnectDatabase } from './database';
import { initializeRedis, closeRedis } from './config/redis';
import { initializeQueues, closeQueues } from './queues/jobQueue';
import { ensureUploadDir } from './utils/fileUtils';

const startServer = async () => {
  try {
    // Ensure upload directory exists
    ensureUploadDir();

    // Connect to MongoDB
    await connectDatabase();

    // Initialize Redis
    await initializeRedis();

    // Initialize queues
    await initializeQueues();

    // Create Express app
    const { default: createApp } = await import('./app');
    const app = createApp();

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`Received ${signal}, starting graceful shutdown`);

      server.close(async () => {
        try {
          await closeQueues();
          await closeRedis();
          await disconnectDatabase();
          logger.info('Graceful shutdown completed');
          process.exit(0);
        } catch (error) {
          logger.error('Error during graceful shutdown', error);
          process.exit(1);
        }
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after 30 seconds');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught exception', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled rejection', { reason, promise });
      process.exit(1);
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
};

startServer();
