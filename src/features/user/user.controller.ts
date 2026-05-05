import { Request, Response } from 'express';
import { userRepository } from '../auth/auth.repository';
import { asyncHandler } from '../../middlewares/errorHandler';
import { successResponse } from '../../utils/response';
import { NotFoundError, ValidationError } from '../../utils/errors';
import { hashPassword } from '../../utils/jwt';
import logger from '../../config/logger';

export class UserController {
  getProfile = asyncHandler(async (req: Request, res: Response) => {
    const user = await userRepository.findById(req.userId!);
    if (!user) {
      throw new NotFoundError('User');
    }

    res.json(successResponse('Profile retrieved', {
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

  updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const { firstName, lastName, avatar } = req.body;

    const updates: any = {};
    if (firstName) updates.firstName = firstName;
    if (lastName) updates.lastName = lastName;
    if (avatar) updates.avatar = avatar;

    if (Object.keys(updates).length === 0) {
      throw new ValidationError('No fields to update');
    }

    const user = await userRepository.updateUser(req.userId!, updates);
    if (!user) {
      throw new NotFoundError('User');
    }

    logger.info(`User profile updated: ${req.userId}`);

    res.json(successResponse('Profile updated', {
      id: user._id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
    }));
  });

  updatePreferences = asyncHandler(async (req: Request, res: Response) => {
    const { theme, language, notificationsEnabled, aiProvider } = req.body;

    const user = await userRepository.findById(req.userId!);
    if (!user) {
      throw new NotFoundError('User');
    }

    user.preferences = {
      theme: theme || user.preferences.theme,
      language: language || user.preferences.language,
      notificationsEnabled: notificationsEnabled !== undefined ? notificationsEnabled : user.preferences.notificationsEnabled,
      aiProvider: aiProvider || user.preferences.aiProvider,
    };

    const updated = await userRepository.updateUser(req.userId!, { preferences: user.preferences });

    logger.info(`User preferences updated: ${req.userId}`);

    res.json(successResponse('Preferences updated', { preferences: updated?.preferences }));
  });

  changePassword = asyncHandler(async (req: Request, res: Response) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      throw new ValidationError('currentPassword and newPassword are required');
    }

    if (newPassword.length < 8) {
      throw new ValidationError('New password must be at least 8 characters');
    }

    const user = await userRepository.findById(req.userId!);
    if (!user) {
      throw new NotFoundError('User');
    }

    // Verify current password (simplified - in production, verify hash)
    const { comparePassword } = await import('../../utils/jwt');
    const isValid = await comparePassword(currentPassword, user.passwordHash);
    if (!isValid) {
      throw new ValidationError('Current password is incorrect');
    }

    const newHash = await hashPassword(newPassword);
    await userRepository.updatePassword(req.userId!, newHash);

    logger.info(`User password changed: ${req.userId}`);

    res.json(successResponse('Password changed successfully'));
  });

  getStats = asyncHandler(async (req: Request, res: Response) => {
    const user = await userRepository.findById(req.userId!);
    if (!user) {
      throw new NotFoundError('User');
    }

    res.json(successResponse('Statistics retrieved', user.stats));
  });

  deleteAccount = asyncHandler(async (req: Request, res: Response) => {
    const { password } = req.body;

    if (!password) {
      throw new ValidationError('Password is required to delete account');
    }

    const user = await userRepository.findById(req.userId!);
    if (!user) {
      throw new NotFoundError('User');
    }

    const { comparePassword } = await import('../../utils/jwt');
    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      throw new ValidationError('Password is incorrect');
    }

    await userRepository.delete(req.userId!);
    logger.warn(`User account deleted: ${req.userId}`);

    res.json(successResponse('Account deleted successfully'));
  });
}

export const userController = new UserController();
