import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { asyncHandler } from '../../middlewares/errorHandler';
import { successResponse } from '../../utils/response';
import Joi from 'joi';
import { validateRequest } from '../../utils/validation';

const registerSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().required(),
    username: Joi.string().alphanum().min(3).max(30).required(),
    password: Joi.string().min(8).required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
  }),
});

const loginSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
});

const refreshTokenSchema = Joi.object({
  body: Joi.object({
    refreshToken: Joi.string().required(),
  }),
});

export class AuthController {
  register = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    res.status(201).json(successResponse('User registered successfully', result, 201));
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json(successResponse('Login successful', result));
  });

  refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const result = await authService.refreshAccessToken(refreshToken);
    res.json(successResponse('Token refreshed', result));
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    await authService.logout(req.userId!, refreshToken);
    res.json(successResponse('Logout successful'));
  });

  logoutAll = asyncHandler(async (req: Request, res: Response) => {
    await authService.logoutAllDevices(req.userId!);
    res.json(successResponse('Logged out from all devices'));
  });
}

export const authController = new AuthController();

// Route handlers with validation
export const authRoutes = {
  register: [validateRequest(registerSchema), authController.register],
  login: [validateRequest(loginSchema), authController.login],
  refreshToken: [validateRequest(refreshTokenSchema), authController.refreshToken],
  logout: [authController.logout],
  logoutAll: [authController.logoutAll],
};
