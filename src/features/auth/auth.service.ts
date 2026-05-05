import { userRepository } from './auth.repository';
import {
  hashPassword,
  comparePassword,
  generateTokenPair,
  verifyRefreshToken,
} from '../../utils/jwt';
import { AuthenticationError, ConflictError, ValidationError } from '../../utils/errors';
import logger from '../../config/logger';
import { validateEmail, validatePassword } from '../../utils/validation';

export class AuthService {
  async register(data: {
    email: string;
    username: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    try {
      // Validation
      if (!validateEmail(data.email)) {
        throw new ValidationError('Invalid email format');
      }

      if (!validatePassword(data.password)) {
        throw new ValidationError(
          'Password must be at least 8 characters with uppercase, lowercase, number, and special character'
        );
      }

      // Check if user exists
      const existingEmail = await userRepository.findByEmail(data.email);
      if (existingEmail) {
        throw new ConflictError('Email already registered');
      }

      const existingUsername = await userRepository.findByUsername(data.username);
      if (existingUsername) {
        throw new ConflictError('Username already taken');
      }

      // Hash password
      const passwordHash = await hashPassword(data.password);

      // Create user
      const user = await userRepository.create({
        email: data.email,
        username: data.username,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
      });

      // Generate tokens
      const { accessToken, refreshToken } = generateTokenPair(user._id.toString());

      // Save refresh token
      await userRepository.updateRefreshToken(user._id.toString(), refreshToken);

      logger.info(`User registered: ${user.email}`);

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
    } catch (error) {
      logger.error('Registration error', error);
      throw error;
    }
  }

  async login(email: string, password: string) {
    try {
      // Find user
      const user = await userRepository.findByEmail(email);
      if (!user) {
        throw new AuthenticationError('Invalid email or password');
      }

      // Check if user is active
      if (!user.isActive) {
        throw new AuthenticationError('Account is inactive');
      }

      // Compare password
      const isPasswordValid = await comparePassword(password, user.passwordHash);
      if (!isPasswordValid) {
        throw new AuthenticationError('Invalid email or password');
      }

      // Generate tokens
      const { accessToken, refreshToken } = generateTokenPair(user._id.toString());

      // Save refresh token
      await userRepository.updateRefreshToken(user._id.toString(), refreshToken);

      logger.info(`User logged in: ${user.email}`);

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
    } catch (error) {
      logger.error('Login error', error);
      throw error;
    }
  }

  async refreshAccessToken(refreshToken: string) {
    try {
      const { userId } = verifyRefreshToken(refreshToken);

      const user = await userRepository.findById(userId);
      if (!user) {
        throw new AuthenticationError('User not found');
      }

      // Verify refresh token exists in DB
      if (!user.refreshTokens.includes(refreshToken)) {
        throw new AuthenticationError('Refresh token not valid');
      }

      // Generate new token pair
      const { accessToken, refreshToken: newRefreshToken } = generateTokenPair(userId);

      // Update refresh token
      await userRepository.updateRefreshToken(userId, refreshToken, true); // revoke old
      await userRepository.updateRefreshToken(userId, newRefreshToken); // add new

      return {
        accessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      logger.error('Token refresh error', error);
      throw error;
    }
  }

  async logout(userId: string, refreshToken: string) {
    try {
      await userRepository.updateRefreshToken(userId, refreshToken, true);
      logger.info(`User logged out: ${userId}`);
    } catch (error) {
      logger.error('Logout error', error);
      throw error;
    }
  }

  async logoutAllDevices(userId: string) {
    try {
      await userRepository.revokeAllRefreshTokens(userId);
      logger.info(`All devices logged out for user: ${userId}`);
    } catch (error) {
      logger.error('Logout all devices error', error);
      throw error;
    }
  }
}

export const authService = new AuthService();
