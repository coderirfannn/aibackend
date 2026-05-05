import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}
export declare const errorHandler: (error: Error | AppError, req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>>;
export declare const asyncHandler: (fn: Function) => (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=errorHandler.d.ts.map