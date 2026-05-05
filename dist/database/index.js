"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.disconnectDatabase = exports.connectDatabase = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const config_1 = __importDefault(require("../config"));
const logger_1 = __importDefault(require("../config/logger"));
const connectDatabase = async () => {
    try {
        const mongoUri = config_1.default.isTest ? config_1.default.mongoTestUri : config_1.default.mongoUri;
        const options = {
            retryWrites: true,
            w: 'majority',
        };
        await mongoose_1.default.connect(mongoUri, options);
        logger_1.default.info(`MongoDB connected: ${mongoUri}`);
        // Enable query logging in development
        if (config_1.default.isDevelopment) {
            mongoose_1.default.set('debug', (collectionName, method, query) => {
                logger_1.default.debug(`${collectionName}.${method}`, JSON.stringify(query));
            });
        }
    }
    catch (error) {
        logger_1.default.error('MongoDB connection failed', error);
        throw error;
    }
};
exports.connectDatabase = connectDatabase;
const disconnectDatabase = async () => {
    try {
        await mongoose_1.default.disconnect();
        logger_1.default.info('MongoDB disconnected');
    }
    catch (error) {
        logger_1.default.error('MongoDB disconnection failed', error);
        throw error;
    }
};
exports.disconnectDatabase = disconnectDatabase;
exports.default = { connectDatabase: exports.connectDatabase, disconnectDatabase: exports.disconnectDatabase };
//# sourceMappingURL=index.js.map