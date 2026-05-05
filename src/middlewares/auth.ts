import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { AuthenticationError, AuthorizationError } from '../utils/errors';
import { User } from '../database/models/User';
import logger from '../config/logger';

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new AuthenticationError('No token provided');
    }

    const { userId } = verifyAccessToken(token);

    // Verify user still exists and is active
    const user = await User.findById(userId);
    if (!user || !user.isActive) {
      throw new AuthenticationError('User not found or inactive');
    }

    req.userId = userId;
    next();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      next(error);
    } else {
      next(new AuthenticationError('Invalid token'));
    }
  }
};

export const authorize = (roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        throw new AuthenticationError('User not authenticated');
      }

      const user = await User.findById(req.userId);
      if (!user) {
        throw new AuthorizationError('User not found');
      }

      if (!roles.includes(user.role)) {
        throw new AuthorizationError('Insufficient permissions');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const optional = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      const { userId } = verifyAccessToken(token);
      req.userId = userId;
    }
  } catch (error) {
    logger.debug('Optional auth token invalid, continuing without auth');
  }
  next();
};
