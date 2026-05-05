"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const auth_repository_1 = require("./auth.repository");
const jwt_1 = require("../../utils/jwt");
const errors_1 = require("../../utils/errors");
const logger_1 = __importDefault(require("../../config/logger"));
const validation_1 = require("../../utils/validation");
class AuthService {
    async register(data) {
        try {
            // Validation
            if (!(0, validation_1.validateEmail)(data.email)) {
                throw new errors_1.ValidationError('Invalid email format');
            }
            if (!(0, validation_1.validatePassword)(data.password)) {
                throw new errors_1.ValidationError('Password must be at least 8 characters with uppercase, lowercase, number, and special character');
            }
            // Check if user exists
            const existingEmail = await auth_repository_1.userRepository.findByEmail(data.email);
            if (existingEmail) {
                throw new errors_1.ConflictError('Email already registered');
            }
            const existingUsername = await auth_repository_1.userRepository.findByUsername(data.username);
            if (existingUsername) {
                throw new errors_1.ConflictError('Username already taken');
            }
            // Hash password
            const passwordHash = await (0, jwt_1.hashPassword)(data.password);
            // Create user
            const user = await auth_repository_1.userRepository.create({
                email: data.email,
                username: data.username,
                passwordHash,
                firstName: data.firstName,
                lastName: data.lastName,
            });
            // Generate tokens
            const { accessToken, refreshToken } = (0, jwt_1.generateTokenPair)(user._id.toString());
            // Save refresh token
            await auth_repository_1.userRepository.updateRefreshToken(user._id.toString(), refreshToken);
            logger_1.default.info(`User registered: ${user.email}`);
            return {
                user: {
                    id: user._id,
                    email: user.email,
                    username: user.username,
                    firstName: user.firstName,
                    lastName: user.lastName,
                },
                accessToken,
                refreshToken,
            };
        }
        catch (error) {
            logger_1.default.error('Registration error', error);
            throw error;
        }
    }
    async login(email, password) {
        try {
            // Find user
            const user = await auth_repository_1.userRepository.findByEmail(email);
            if (!user) {
                throw new errors_1.AuthenticationError('Invalid email or password');
            }
            // Check if user is active
            if (!user.isActive) {
                throw new errors_1.AuthenticationError('Account is inactive');
            }
            // Compare password
            const isPasswordValid = await (0, jwt_1.comparePassword)(password, user.passwordHash);
            if (!isPasswordValid) {
                throw new errors_1.AuthenticationError('Invalid email or password');
            }
            // Generate tokens
            const { accessToken, refreshToken } = (0, jwt_1.generateTokenPair)(user._id.toString());
            // Save refresh token
            await auth_repository_1.userRepository.updateRefreshToken(user._id.toString(), refreshToken);
            logger_1.default.info(`User logged in: ${user.email}`);
            return {
                user: {
                    id: user._id,
                    email: user.email,
                    username: user.username,
                    firstName: user.firstName,
                    lastName: user.lastName,
                },
                accessToken,
                refreshToken,
            };
        }
        catch (error) {
            logger_1.default.error('Login error', error);
            throw error;
        }
    }
    async refreshAccessToken(refreshToken) {
        try {
            const { userId } = (0, jwt_1.verifyRefreshToken)(refreshToken);
            const user = await auth_repository_1.userRepository.findById(userId);
            if (!user) {
                throw new errors_1.AuthenticationError('User not found');
            }
            // Verify refresh token exists in DB
            if (!user.refreshTokens.includes(refreshToken)) {
                throw new errors_1.AuthenticationError('Refresh token not valid');
            }
            // Generate new token pair
            const { accessToken, refreshToken: newRefreshToken } = (0, jwt_1.generateTokenPair)(userId);
            // Update refresh token
            await auth_repository_1.userRepository.updateRefreshToken(userId, refreshToken, true); // revoke old
            await auth_repository_1.userRepository.updateRefreshToken(userId, newRefreshToken); // add new
            return {
                accessToken,
                refreshToken: newRefreshToken,
            };
        }
        catch (error) {
            logger_1.default.error('Token refresh error', error);
            throw error;
        }
    }
    async logout(userId, refreshToken) {
        try {
            await auth_repository_1.userRepository.updateRefreshToken(userId, refreshToken, true);
            logger_1.default.info(`User logged out: ${userId}`);
        }
        catch (error) {
            logger_1.default.error('Logout error', error);
            throw error;
        }
    }
    async logoutAllDevices(userId) {
        try {
            await auth_repository_1.userRepository.revokeAllRefreshTokens(userId);
            logger_1.default.info(`All devices logged out for user: ${userId}`);
        }
        catch (error) {
            logger_1.default.error('Logout all devices error', error);
            throw error;
        }
    }
}
exports.AuthService = AuthService;
exports.authService = new AuthService();
//# sourceMappingURL=auth.service.js.map