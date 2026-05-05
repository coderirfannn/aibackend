import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import config from '../config';
import logger from '../config/logger';

const accessTokenOptions: jwt.SignOptions = {
  expiresIn: config.jwt.expiresIn as jwt.SignOptions['expiresIn'],
};

const refreshTokenOptions: jwt.SignOptions = {
  expiresIn: config.jwt.refreshExpiresIn as jwt.SignOptions['expiresIn'],
};

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const generateAccessToken = (userId: string): string => {
  return jwt.sign({ userId }, config.jwt.secret, accessTokenOptions);
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ userId }, config.jwt.refreshSecret, refreshTokenOptions);
};

export const verifyAccessToken = (token: string): { userId: string } => {
  try {
    return jwt.verify(token, config.jwt.secret) as { userId: string };
  } catch (error) {
    logger.error('Access token verification failed', error);
    throw new Error('Invalid access token');
  }
};

export const verifyRefreshToken = (token: string): { userId: string } => {
  try {
    return jwt.verify(token, config.jwt.refreshSecret) as { userId: string };
  } catch (error) {
    logger.error('Refresh token verification failed', error);
    throw new Error('Invalid refresh token');
  }
};

export const generateTokenPair = (userId: string) => {
  return {
    accessToken: generateAccessToken(userId),
    refreshToken: generateRefreshToken(userId),
  };
};
