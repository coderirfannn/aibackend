import { Request, Response } from 'express';
export declare class AIController {
    analyzeAnswer: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getFeedback: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getStudyRecommendations: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getSuggestedProblems: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
export declare const aiController: AIController;
//# sourceMappingURL=ai.controller.d.ts.map