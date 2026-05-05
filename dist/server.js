"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = __importDefault(require("./config"));
const logger_1 = __importDefault(require("./config/logger"));
const database_1 = require("./database");
const redis_1 = require("./config/redis");
const jobQueue_1 = require("./queues/jobQueue");
const fileUtils_1 = require("./utils/fileUtils");
const startServer = async () => {
    try {
        // Ensure upload directory exists
        (0, fileUtils_1.ensureUploadDir)();
        // Connect to MongoDB
        await (0, database_1.connectDatabase)();
        // Initialize Redis
        await (0, redis_1.initializeRedis)();
        // Initialize queues
        await (0, jobQueue_1.initializeQueues)();
        // Create Express app
        const { default: createApp } = await Promise.resolve().then(() => __importStar(require('./app')));
        const app = createApp();
        // Start server
        const server = app.listen(config_1.default.port, () => {
            logger_1.default.info(`Server running on port ${config_1.default.port} in ${config_1.default.nodeEnv} mode`);
        });
        // Graceful shutdown
        const gracefulShutdown = async (signal) => {
            logger_1.default.info(`Received ${signal}, starting graceful shutdown`);
            server.close(async () => {
                try {
                    await (0, jobQueue_1.closeQueues)();
                    await (0, redis_1.closeRedis)();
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