import { Request, Response } from 'express';
export declare class AnalysisController {
    startSession: (req: Request, res: Response, next: import("express").NextFunction) => void;
    endSession: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getMistakeAnalysis: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getDetailedAnalysis: (req: Request, res: Response, next: import("express").NextFunction) => void;
    recordMistake: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
export declare const analysisController: AnalysisController;
//# sourceMappingURL=analysis.controller.d.ts.map