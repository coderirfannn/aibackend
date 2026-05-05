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
exports.userController = exports.UserController = void 0;
const auth_repository_1 = require("../auth/auth.repository");
const errorHandler_1 = require("../../middlewares/errorHandler");
const response_1 = require("../../utils/response");
const errors_1 = require("../../utils/errors");
const jwt_1 = require("../../utils/jwt");
const logger_1 = __importDefault(require("../../config/logger"));
class UserController {
    constructor() {
        this.getProfile = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const user = await auth_repository_1.userRepository.findById(req.userId);
            if (!user) {
                throw new errors_1.NotFoundError('User');
            }
            res.json((0, response_1.successResponse)('Profile retrieved', {
                id: user._id,
                email: user.email,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                avatar: user.avatar,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
                preferences: user.preferences,
                stats: user.stats,
            }));
        });
        this.updateProfile = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { firstName, lastName, avatar } = req.body;
            const updates = {};
            if (firstName)
                updates.firstName = firstName;
            if (lastName)
                updates.lastName = lastName;
            if (avatar)
                updates.avatar = avatar;
            if (Object.keys(updates).length === 0) {
                throw new errors_1.ValidationError('No fields to update');
            }
            const user = await auth_repository_1.userRepository.updateUser(req.userId, updates);
            if (!user) {
                throw new errors_1.NotFoundError('User');
            }
            logger_1.default.info(`User profile updated: ${req.userId}`);
            res.json((0, response_1.successResponse)('Profile updated', {
                id: user._id,
                email: user.email,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                avatar: user.avatar,
            }));
        });
        this.updatePreferences = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { theme, language, notificationsEnabled, aiProvider } = req.body;
            const user = await auth_repository_1.userRepository.findById(req.userId);
            if (!user) {
                throw new errors_1.NotFoundError('User');
            }
            user.preferences = {
                theme: theme || user.preferences.theme,
                language: language || user.preferences.language,
                notificationsEnabled: notificationsEnabled !== undefined ? notificationsEnabled : user.preferences.notificationsEnabled,
                aiProvider: aiProvider || user.preferences.aiProvider,
            };
            const updated = await auth_repository_1.userRepository.updateUser(req.userId, { preferences: user.preferences });
            logger_1.default.info(`User preferences updated: ${req.userId}`);
            res.json((0, response_1.successResponse)('Preferences updated', { preferences: updated?.preferences }));
        });
        this.changePassword = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { currentPassword, newPassword } = req.body;
            if (!currentPassword || !newPassword) {
                throw new errors_1.ValidationError('currentPassword and newPassword are required');
            }
            if (newPassword.length < 8) {
                throw new errors_1.ValidationError('New password must be at least 8 characters');
            }
            const user = await auth_repository_1.userRepository.findById(req.userId);
            if (!user) {
                throw new errors_1.NotFoundError('User');
            }
            // Verify current password (simplified - in production, verify hash)
            const { comparePassword } = await Promise.resolve().then(() => __importStar(require('../../utils/jwt')));
            const isValid = await comparePassword(currentPassword, user.passwordHash);
            if (!isValid) {
                throw new errors_1.ValidationError('Current password is incorrect');
            }
            const newHash = await (0, jwt_1.hashPassword)(newPassword);
            await auth_repository_1.userRepository.updatePassword(req.userId, newHash);
            logger_1.default.info(`User password changed: ${req.userId}`);
            res.json((0, response_1.successResponse)('Password changed successfully'));
        });
        this.getStats = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const user = await auth_repository_1.userRepository.findById(req.userId);
            if (!user) {
                throw new errors_1.NotFoundError('User');
            }
            res.json((0, response_1.successResponse)('Statistics retrieved', user.stats));
        });
        this.deleteAccount = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { password } = req.body;
            if (!password) {
                throw new errors_1.ValidationError('Password is required to delete account');
            }
            const user = await auth_repository_1.userRepository.findById(req.userId);
            if (!user) {
                throw new errors_1.NotFoundError('User');
            }
            const { comparePassword } = await Promise.resolve().then(() => __importStar(require('../../utils/jwt')));
            const isValid = await comparePassword(password, user.passwordHash);
            if (!isValid) {
                throw new errors_1.ValidationError('Password is incorrect');
            }
            await auth_repository_1.userRepository.delete(req.userId);
            logger_1.default.warn(`User account deleted: ${req.userId}`);
            res.json((0, response_1.successResponse)('Account deleted successfully'));
        });
    }
}
exports.UserController = UserController;
exports.userController = new UserController();
//# sourceMappingURL=user.controller.js.map