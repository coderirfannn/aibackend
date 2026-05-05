import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
export declare const validateRequest: (schema: Joi.Schema) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const emailSchema: Joi.StringSchema<string>;
export declare const passwordSchema: Joi.StringSchema<string>;
export declare const usernameSchema: Joi.StringSchema<string>;
export declare const validateEmail: (email: string) => boolean;
export declare const validatePassword: (password: string) => boolean;
//# sourceMappingURL=validation.d.ts.map