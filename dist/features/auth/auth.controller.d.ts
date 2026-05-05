import { Request, Response, NextFunction } from 'express';
export declare class AuthController {
    register: (req: Request, res: Response, next: NextFunction) => void;
    login: (req: Request, res: Response, next: NextFunction) => void;
    refreshToken: (req: Request, res: Response, next: NextFunction) => void;
    logout: (req: Request, res: Response, next: NextFunction) => void;
    logoutAll: (req: Request, res: Response, next: NextFunction) => void;
}
export declare const authController: AuthController;
export declare const authRoutes: {
    register: ((req: Request, res: Response, next: NextFunction) => void)[];
    login: ((req: Request, res: Response, next: NextFunction) => void)[];
    refreshToken: ((req: Request, res: Response, next: NextFunction) => void)[];
    logout: ((req: Request, res: Response, next: NextFunction) => void)[];
    logoutAll: ((req: Request, res: Response, next: NextFunction) => void)[];
};
//# sourceMappingURL=auth.controller.d.ts.map