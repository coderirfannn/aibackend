"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRepository = exports.UserRepository = void 0;
const User_1 = require("../../database/models/User");
const logger_1 = __importDefault(require("../../config/logger"));
class UserRepository {
    async findById(id) {
        try {
            return (await User_1.User.findById(id).select('-passwordHash -refreshTokens'));
        }
        catch (error) {
            logger_1.default.error('Error finding user by ID', error);
            return null;
        }
    }
    async findByEmail(email) {
        try {
            return await User_1.User.findOne({ email: email.toLowerCase() });
        }
        catch (error) {
            logger_1.default.error('Error finding user by email', error);
            return null;
        }
    }
    async findByUsername(username) {
        try {
            return await User_1.User.findOne({ username });
        }
        catch (error) {
            logger_1.default.error('Error finding user by username', error);
            return null;
        }
    }
    async create(data) {
        const user = new User_1.User({
            email: data.email.toLowerCase(),
            username: data.username,
            passwordHash: data.passwordHash,
            firstName: data.firstName,
            lastName: data.lastName,
        });
        return await user.save();
    }
    async updateRefreshToken(userId, token, isRevoke = false) {
        try {
            if (isRevoke) {
                await User_1.User.updateOne({ _id: userId }, { $pull: { refreshTokens: token } });
            }
            else {
                await User_1.User.updateOne({ _id: userId }, { $addToSet: { refreshTokens: token } });
            }
        }
        catch (error) {
            logger_1.default.error('Error updating refresh token', error);
            throw error;
        }
    }
    async updateUser(userId, updates) {
        try {
            return await User_1.User.findByIdAndUpdate(userId, updates, { new: true });
        }
        catch (error) {
            logger_1.default.error('Error updating user', error);
            throw error;
        }
    }
    async updatePassword(userId, passwordHash) {
        try {
            await User_1.User.updateOne({ _id: userId }, { passwordHash });
        }
        catch (error) {
            logger_1.default.error('Error updating password', error);
            throw error;
        }
    }
    async delete(userId) {
        try {
            await User_1.User.deleteOne({ _id: userId });
        }
        catch (error) {
            logger_1.default.error('Error deleting user', error);
            throw error;
        }
    }
    async verifyEmail(userId) {
        try {
            await User_1.User.updateOne({ _id: userId }, { isEmailVerified: true });
        }
        catch (error) {
            logger_1.default.error('Error verifying email', error);
            throw error;
        }
    }
    async revokeAllRefreshTokens(userId) {
        try {
            await User_1.User.updateOne({ _id: userId }, { refreshTokens: [] });
        }
        catch (error) {
            logger_1.default.error('Error revoking refresh tokens', error);
            throw error;
        }
    }
}
exports.UserRepository = UserRepository;
exports.userRepository = new UserRepository();
//# sourceMappingURL=auth.repository.js.map