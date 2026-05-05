import { Request, Response } from 'express';
export declare class UserController {
    getProfile: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateProfile: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updatePreferences: (req: Request, res: Response, next: import("express").NextFunction) => void;
    changePassword: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getStats: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deleteAccount: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
export declare const userController: UserController;
//# sourceMappingURL=user.controller.d.ts.map