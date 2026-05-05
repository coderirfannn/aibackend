"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = exports.errorHandler = void 0;
const errors_1 = require("../utils/errors");
const logger_1 = __importDefault(require("../config/logger"));
const response_1 = require("../utils/response");
const errorHandler = (error, req, res, next) => {
    logger_1.default.error('Error occurred', {
        message: error.message,
        stack: error.stack,
        url: req.url,
        method: req.method,
    });
    if (error instanceof errors_1.AppError) {
        return res.status(error.statusCode).json((0, response_1.errorResponse)(error.message, error.statusCode));
    }
    return res.status(500).json((0, response_1.errorResponse)('Internal server error', 500));
};
exports.errorHandler = errorHandler;
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
//# sourceMappingURL=errorHandler.js.map