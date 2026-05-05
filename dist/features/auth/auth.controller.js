"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = exports.authController = exports.AuthController = void 0;
const auth_service_1 = require("./auth.service");
const errorHandler_1 = require("../../middlewares/errorHandler");
const response_1 = require("../../utils/response");
const joi_1 = __importDefault(require("joi"));
const validation_1 = require("../../utils/validation");
const registerSchema = joi_1.default.object({
    body: joi_1.default.object({
        email: joi_1.default.string().email().required(),
        username: joi_1.default.string().alphanum().min(3).max(30).required(),
        password: joi_1.default.string().min(8).required(),
        firstName: joi_1.default.string().required(),
        lastName: joi_1.default.string().required(),
    }),
});
const loginSchema = joi_1.default.object({
    body: joi_1.default.object({
        email: joi_1.default.string().email().required(),
        password: joi_1.default.string().required(),
    }),
});
const refreshTokenSchema = joi_1.default.object({
    body: joi_1.default.object({
        refreshToken: joi_1.default.string().required(),
    }),
});
class AuthController {
    constructor() {
        this.register = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const result = await auth_service_1.authService.register(req.body);
            res.status(201).json((0, response_1.successResponse)('User registered successfully', result, 201));
        });
        this.login = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { email, password } = req.body;
            const result = await auth_service_1.authService.login(email, password);
            res.json((0, response_1.successResponse)('Login successful', result));
        });
        this.refreshToken = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { refreshToken } = req.body;
            const result = await auth_service_1.authService.refreshAccessToken(refreshToken);
            res.json((0, response_1.successResponse)('Token refreshed', result));
        });
        this.logout = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { refreshToken } = req.body;
            await auth_service_1.authService.logout(req.userId, refreshToken);
            res.json((0, response_1.successResponse)('Logout successful'));
        });
        this.logoutAll = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            await auth_service_1.authService.logoutAllDevices(req.userId);
            res.json((0, response_1.successResponse)('Logged out from all devices'));
        });
    }
}
exports.AuthController = AuthController;
exports.authController = new AuthController();
// Route handlers with validation
exports.authRoutes = {
    register: [(0, validation_1.validateRequest)(registerSchema), exports.authController.register],
    login: [(0, validation_1.validateRequest)(loginSchema), exports.authController.login],
    refreshToken: [(0, validation_1.validateRequest)(refreshTokenSchema), exports.authController.refreshToken],
    logout: [exports.authController.logout],
    logoutAll: [exports.authController.logoutAll],
};
//# sourceMappingURL=auth.controller.js.map