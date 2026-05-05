"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.optional = exports.authorize = exports.authenticate = void 0;
const jwt_1 = require("../utils/jwt");
const errors_1 = require("../utils/errors");
const User_1 = require("../database/models/User");
const logger_1 = __importDefault(require("../config/logger"));
const authenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            throw new errors_1.AuthenticationError('No token provided');
        }
        const { userId } = (0, jwt_1.verifyAccessToken)(token);
        // Verify user still exists and is active
        const user = await User_1.User.findById(userId);
        if (!user || !user.isActive) {
            throw new errors_1.AuthenticationError('User not found or inactive');
        }
        req.userId = userId;
        next();
    }
    catch (error) {
        if (error instanceof errors_1.AuthenticationError) {
            next(error);
        }
        else {
            next(new errors_1.AuthenticationError('Invalid token'));
        }
    }
};
exports.authenticate = authenticate;
const authorize = (roles) => {
    return async (req, res, next) => {
        try {
            if (!req.userId) {
                throw new errors_1.AuthenticationError('User not authenticated');
            }
            const user = await User_1.User.findById(req.userId);
            if (!user) {
                throw new errors_1.AuthorizationError('User not found');
            }
            if (!roles.includes(user.role)) {
                throw new errors_1.AuthorizationError('Insufficient permissions');
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.authorize = authorize;
const optional = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (token) {
            const { userId } = (0, jwt_1.verifyAccessToken)(token);
            req.userId = userId;
        }
    }
    catch (error) {
        logger_1.default.debug('Optional auth token invalid, continuing without auth');
    }
    next();
};
exports.optional = optional;
//# sourceMappingURL=auth.js.map