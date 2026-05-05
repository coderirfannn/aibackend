import Tesseract from 'tesseract.js';
import sharp from 'sharp';
import config from '../../config';
import logger from '../../config/logger';
import { withTimeout, retryWithExponentialBackoff } from '../../utils/asyncUtils';

export class OCRService {
  async extractTextFromImage(imagePath: string): Promise<string> {
    try {
      return await retryWithExponentialBackoff(
        async () => {
          logger.info(`Extracting text from image: ${imagePath}`);

          const result = await withTimeout(
            Tesseract.recognize(imagePath, 'eng', {
              logger: (m) => {
                if (m.status === 'recognizing text') {
                  logger.debug(`OCR progress: ${Math.round(m.progress * 100)}%`);
                }
              },
            }),
            config.ocr.timeout,
            'OCR extraction timeout'
          );

          const text = result.data.text.trim();
          logger.info(`OCR extraction completed, extracted ${text.length} characters`);

          return text;
        },
        2,
        1000
      );
    } catch (error) {
      logger.error('OCR extraction failed', error);
      throw error;
    }
  }

  async optimizeImage(imagePath: string, outputPath: string): Promise<void> {
    try {
      logger.info(`Optimizing image: ${imagePath}`);

      await sharp(imagePath)
        .resize(1920, 1080, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .grayscale()
        .normalize()
        .toFile(outputPath);

      logger.info(`Image optimized: ${outputPath}`);
    } catch (error) {
      logger.error('Image optimization failed', error);
      throw error;
    }
  }

  async validateImage(imagePath: string): Promise<boolean> {
    try {
      const metadata = await sharp(imagePath).metadata();
      return !!metadata.width && !!metadata.height;
    } catch (error) {
      logger.error('Image validation failed', error);
      return false;
    }
  }

  async getImageMetadata(imagePath: string) {
    try {
      return await sharp(imagePath).metadata();
    } catch (error) {
      logger.error('Failed to get image metadata', error);
      throw error;
    }
  }
}

export const ocrService = new OCRService();
