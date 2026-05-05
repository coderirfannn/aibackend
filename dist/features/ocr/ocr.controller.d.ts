import { Request, Response } from 'express';
import multer from 'multer';
export declare class OCRController {
    uploadAndExtract: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getProblemById: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getUserProblems: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getProblemsByMode: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getStatistics: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deleteProblem: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
export declare const ocrController: OCRController;
export declare const ocrUpload: multer.Multer;
//# sourceMappingURL=ocr.controller.d.ts.map