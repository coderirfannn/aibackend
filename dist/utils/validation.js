"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validatePassword = exports.validateEmail = exports.usernameSchema = exports.passwordSchema = exports.emailSchema = exports.validateRequest = void 0;
const joi_1 = __importDefault(require("joi"));
const errors_1 = require("./errors");
const validateRequest = (schema) => {
    return async (req, res, next) => {
        try {
            await schema.validateAsync({
                body: req.body,
                params: req.params,
                query: req.query,
            }, {
                abortEarly: false,
                stripUnknown: true,
            });
            next();
        }
        catch (error) {
            if (error instanceof joi_1.default.ValidationError) {
                const messages = error.details.map((d) => `${d.path.join('.')}: ${d.message}`);
                next(new errors_1.ValidationError(messages.join(', ')));
            }
            else {
                next(error);
            }
        }
    };
};
exports.validateRequest = validateRequest;
exports.emailSchema = joi_1.default.string().email().required();
exports.passwordSchema = joi_1.default.string().min(8).required();
exports.usernameSchema = joi_1.default.string().alphanum().min(3).max(30).required();
const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};
exports.validateEmail = validateEmail;
const validatePassword = (password) => {
    // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
};
exports.validatePassword = validatePassword;
//# sourceMappingURL=validation.js.map