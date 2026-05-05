import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { ocrService } from './ocr.service';
import { problemRepository } from './problem.repository';
import { asyncHandler } from '../../middlewares/errorHandler';
import { successResponse, paginatedResponse } from '../../utils/response';
import multer from 'multer';
import path from 'path';
import { randomUUID } from 'crypto';
import { ValidationError, NotFoundError } from '../../utils/errors';
import config from '../../config';
import logger from '../../config/logger';

type AuthenticatedUploadRequest = Request & {
  userId?: string;
  file?: Express.Multer.File;
};

const upload = multer({
  dest: config.upload.directory,
  limits: {
    fileSize: config.upload.maxSize,
  },
  fileFilter: (req, file, cb) => {
    if (!config.upload.allowedMimeTypes.includes(file.mimetype)) {
      cb(new ValidationError(`File type ${file.mimetype} not allowed`));
    } else {
      cb(null, true);
    }
  },
});

export class OCRController {
  uploadAndExtract = asyncHandler(async (req: AuthenticatedUploadRequest, res: Response) => {
    if (!req.file) {
      throw new ValidationError('No file uploaded');
    }

    if (!req.userId) {
      throw new ValidationError('User not authenticated');
    }

    const { mode, subject, difficulty, title } = req.body;

    // Validate required fields
    if (!mode || !subject) {
      throw new ValidationError('Mode and subject are required');
    }

    try {
      // Optimize image
      const optimizedPath = path.join(
        config.upload.directory,
        `optimized-${randomUUID()}-${req.file.filename}`
      );
      await ocrService.optimizeImage(req.file.path, optimizedPath);

      // Extract text
      const extractedText = await ocrService.extractTextFromImage(optimizedPath);

      if (!extractedText || extractedText.length < 5) {
        throw new ValidationError('Could not extract meaningful text from image');
      }

      // Save problem to database
      const problem = await problemRepository.create({
        userId: new Types.ObjectId(req.userId),
        title: title || 'Untitled Problem',
        imageUrl: `/uploads/${path.basename(optimizedPath)}`,
        imageS3Key: undefined, // For S3 storage later
        mode,
        subject,
        difficulty: difficulty || 'medium',
        ocrText: extractedText,
      });

      logger.info(`Problem created with OCR: ${problem._id}`);

      res.status(201).json(
        successResponse('Image uploaded and text extracted', {
          problemId: problem._id,
          ocrText: extractedText,
          imageUrl: problem.imageUrl,
        }, 201)
      );
    } catch (error) {
      logger.error('OCR processing error', error);
      throw error;
    }
  });

  getProblemById = asyncHandler(async (req: AuthenticatedUploadRequest, res: Response) => {
    const { problemId } = req.params;

    const problem = await problemRepository.findById(problemId);
    if (!problem) {
      throw new NotFoundError('Problem');
    }

    if (problem.userId.toString() !== req.userId) {
      throw new ValidationError('Unauthorized');
    }

    res.json(successResponse('Problem retrieved', problem));
  });

  getUserProblems = asyncHandler(async (req: AuthenticatedUploadRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const { problems, total } = await problemRepository.findByUserId(req.userId!, page, limit);

    res.json(paginatedResponse(problems, page, limit, total, 'Problems retrieved'));
  });

  getProblemsByMode = asyncHandler(async (req: AuthenticatedUploadRequest, res: Response) => {
    const { mode } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const validModes = ['learn', 'exam', 'code'];
    if (!validModes.includes(mode)) {
      throw new ValidationError(`Invalid mode. Must be one of: ${validModes.join(', ')}`);
    }

    const { problems, total } = await problemRepository.findByUserIdAndMode(
      req.userId!,
      mode,
      page,
      limit
    );

    res.json(paginatedResponse(problems, page, limit, total, `${mode} problems retrieved`));
  });

  getStatistics = asyncHandler(async (req: AuthenticatedUploadRequest, res: Response) => {
    const stats = await problemRepository.getStatistics(req.userId!);
    res.json(successResponse('Statistics retrieved', stats));
  });

  deleteProblem = asyncHandler(async (req: AuthenticatedUploadRequest, res: Response) => {
    const { problemId } = req.params;

    const problem = await problemRepository.findById(problemId);
    if (!problem) {
      throw new NotFoundError('Problem');
    }

    if (problem.userId.toString() !== req.userId) {
      throw new ValidationError('Unauthorized');
    }

    await problemRepository.delete(problemId);
    res.json(successResponse('Problem deleted'));
  });
}

export const ocrController = new OCRController();
export const ocrUpload = upload;
