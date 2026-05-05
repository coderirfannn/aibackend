import { User, IUser } from '../../database/models/User';
import { Types } from 'mongoose';
import logger from '../../config/logger';

export class UserRepository {
  async findById(id: string): Promise<IUser | null> {
    try {
      return (await User.findById(id).select('-passwordHash -refreshTokens')) as IUser | null;
    } catch (error) {
      logger.error('Error finding user by ID', error);
      return null;
    }
  }

  async findByEmail(email: string): Promise<IUser | null> {
    try {
      return await User.findOne({ email: email.toLowerCase() });
    } catch (error) {
      logger.error('Error finding user by email', error);
      return null;
    }
  }

  async findByUsername(username: string): Promise<IUser | null> {
    try {
      return await User.findOne({ username });
    } catch (error) {
      logger.error('Error finding user by username', error);
      return null;
    }
  }

  async create(data: {
    email: string;
    username: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
  }): Promise<IUser> {
    const user = new User({
      email: data.email.toLowerCase(),
      username: data.username,
      passwordHash: data.passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
    });

    return await user.save();
  }

  async updateRefreshToken(userId: string, token: string, isRevoke: boolean = false): Promise<void> {
    try {
      if (isRevoke) {
        await User.updateOne({ _id: userId }, { $pull: { refreshTokens: token } });
      } else {
        await User.updateOne({ _id: userId }, { $addToSet: { refreshTokens: token } });
      }
    } catch (error) {
      logger.error('Error updating refresh token', error);
      throw error;
    }
  }

  async updateUser(userId: string, updates: Partial<IUser>): Promise<IUser | null> {
    try {
      return await User.findByIdAndUpdate(userId, updates, { new: true });
    } catch (error) {
      logger.error('Error updating user', error);
      throw error;
    }
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    try {
      await User.updateOne({ _id: userId }, { passwordHash });
    } catch (error) {
      logger.error('Error updating password', error);
      throw error;
    }
  }

  async delete(userId: string): Promise<void> {
    try {
      await User.deleteOne({ _id: userId });
    } catch (error) {
      logger.error('Error deleting user', error);
      throw error;
    }
  }

  async verifyEmail(userId: string): Promise<void> {
    try {
      await User.updateOne({ _id: userId }, { isEmailVerified: true });
    } catch (error) {
      logger.error('Error verifying email', error);
      throw error;
    }
  }

  async revokeAllRefreshTokens(userId: string): Promise<void> {
    try {
      await User.updateOne({ _id: userId }, { refreshTokens: [] });
    } catch (error) {
      logger.error('Error revoking refresh tokens', error);
      throw error;
    }
  }
}

export const userRepository = new UserRepository();
