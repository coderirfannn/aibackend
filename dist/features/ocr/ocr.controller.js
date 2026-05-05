"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ocrUpload = exports.ocrController = exports.OCRController = void 0;
const mongoose_1 = require("mongoose");
const ocr_service_1 = require("./ocr.service");
const problem_repository_1 = require("./problem.repository");
const errorHandler_1 = require("../../middlewares/errorHandler");
const response_1 = require("../../utils/response");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const crypto_1 = require("crypto");
const errors_1 = require("../../utils/errors");
const config_1 = __importDefault(require("../../config"));
const logger_1 = __importDefault(require("../../config/logger"));
const upload = (0, multer_1.default)({
    dest: config_1.default.upload.directory,
    limits: {
        fileSize: config_1.default.upload.maxSize,
    },
    fileFilter: (req, file, cb) => {
        if (!config_1.default.upload.allowedMimeTypes.includes(file.mimetype)) {
            cb(new errors_1.ValidationError(`File type ${file.mimetype} not allowed`));
        }
        else {
            cb(null, true);
        }
    },
});
class OCRController {
    constructor() {
        this.uploadAndExtract = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            if (!req.file) {
                throw new errors_1.ValidationError('No file uploaded');
            }
            if (!req.userId) {
                throw new errors_1.ValidationError('User not authenticated');
            }
            const { mode, subject, difficulty, title } = req.body;
            // Validate required fields
            if (!mode || !subject) {
                throw new errors_1.ValidationError('Mode and subject are required');
            }
            try {
                // Optimize image
                const optimizedPath = path_1.default.join(config_1.default.upload.directory, `optimized-${(0, crypto_1.randomUUID)()}-${req.file.filename}`);
                await ocr_service_1.ocrService.optimizeImage(req.file.path, optimizedPath);
                // Extract text
                const extractedText = await ocr_service_1.ocrService.extractTextFromImage(optimizedPath);
                if (!extractedText || extractedText.length < 5) {
                    throw new errors_1.ValidationError('Could not extract meaningful text from image');
                }
                // Save problem to database
                const problem = await problem_repository_1.problemRepository.create({
                    userId: new mongoose_1.Types.ObjectId(req.userId),
                    title: title || 'Untitled Problem',
                    imageUrl: `/uploads/${path_1.default.basename(optimizedPath)}`,
                    imageS3Key: undefined, // For S3 storage later
                    mode,
                    subject,
                    difficulty: difficulty || 'medium',
                    ocrText: extractedText,
                });
                logger_1.default.info(`Problem created with OCR: ${problem._id}`);
                res.status(201).json((0, response_1.successResponse)('Image uploaded and text extracted', {
                    problemId: problem._id,
                    ocrText: extractedText,
                    imageUrl: problem.imageUrl,
                }, 201));
            }
            catch (error) {
                logger_1.default.error('OCR processing error', error);
                throw error;
            }
        });
        this.getProblemById = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { problemId } = req.params;
            const problem = await problem_repository_1.problemRepository.findById(problemId);
            if (!problem) {
                throw new errors_1.NotFoundError('Problem');
            }
            if (problem.userId.toString() !== req.userId) {
                throw new errors_1.ValidationError('Unauthorized');
            }
            res.json((0, response_1.successResponse)('Problem retrieved', problem));
        });
        this.getUserProblems = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const { problems, total } = await problem_repository_1.problemRepository.findByUserId(req.userId, page, limit);
            res.json((0, response_1.paginatedResponse)(problems, page, limit, total, 'Problems retrieved'));
        });
        this.getProblemsByMode = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { mode } = req.params;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const validModes = ['learn', 'exam', 'code'];
            if (!validModes.includes(mode)) {
                throw new errors_1.ValidationError(`Invalid mode. Must be one of: ${validModes.join(', ')}`);
            }
            const { problems, total } = await problem_repository_1.problemRepository.findByUserIdAndMode(req.userId, mode, page, limit);
            res.json((0, response_1.paginatedResponse)(problems, page, limit, total, `${mode} problems retrieved`));
        });
        this.getStatistics = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const stats = await problem_repository_1.problemRepository.getStatistics(req.userId);
            res.json((0, response_1.successResponse)('Statistics retrieved', stats));
        });
        this.deleteProblem = (0, errorHandler_1.asyncHandler)(async (req, res) => {
            const { problemId } = req.params;
            const problem = await problem_repository_1.problemRepository.findById(problemId);
            if (!problem) {
                throw new errors_1.NotFoundError('Problem');
            }
            if (problem.userId.toString() !== req.userId) {
                throw new errors_1.ValidationError('Unauthorized');
            }
            await problem_repository_1.problemRepository.delete(problemId);
            res.json((0, response_1.successResponse)('Problem deleted'));
        });
    }
}
exports.OCRController = OCRController;
exports.ocrController = new OCRController();
exports.ocrUpload = upload;
//# sourceMappingURL=ocr.controller.js.map