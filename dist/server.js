"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = __importDefault(require("./config"));
const logger_1 = __importDefault(require("./config/logger"));
const database_1 = require("./database");
const fileUtils_1 = require("./utils/fileUtils");
const app_1 = __importDefault(require("./app"));
const startServer = async () => {
    try {
        // Ensure upload directory exists
        (0, fileUtils_1.ensureUploadDir)();
        // Connect to MongoDB
        await (0, database_1.connectDatabase)();
        // Create Express app
        const app = (0, app_1.default)();
        // Start server
        const server = app.listen(config_1.default.port, () => {
            logger_1.default.info(`Server running on port ${config_1.default.port} in ${config_1.default.nodeEnv} mode`);
        });
        // Graceful shutdown
        const gracefulShutdown = async (signal) => {
            logger_1.default.info(`Received ${signal}, starting graceful shutdown`);
            server.close(async () => {
                try {
                    await (0, database_1.disconnectDatabase)();
                    logger_1.default.info('Graceful shutdown completed');
                    process.exit(0);
                }
                catch (error) {
                    logger_1.default.error('Error during graceful shutdown', error);
                    process.exit(1);
                }
            });
            // Force shutdown after 30 seconds
            setTimeout(() => {
                logger_1.default.error('Forced shutdown after 30 seconds');
                process.exit(1);
            }, 30000);
        };
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
        // Handle uncaught exceptions
        process.on('uncaughtException', (error) => {
            logger_1.default.error('Uncaught exception', error);
            process.exit(1);
        });
        process.on('unhandledRejection', (reason, promise) => {
            logger_1.default.error('Unhandled rejection', { reason, promise });
            process.exit(1);
        });
    }
    catch (error) {
        logger_1.default.error('Failed to start server', error);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=server.js.map