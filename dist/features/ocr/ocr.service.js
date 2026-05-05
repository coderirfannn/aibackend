"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ocrService = exports.OCRService = void 0;
const tesseract_js_1 = __importDefault(require("tesseract.js"));
const sharp_1 = __importDefault(require("sharp"));
const config_1 = __importDefault(require("../../config"));
const logger_1 = __importDefault(require("../../config/logger"));
const asyncUtils_1 = require("../../utils/asyncUtils");
class OCRService {
    async extractTextFromImage(imagePath) {
        try {
            return await (0, asyncUtils_1.retryWithExponentialBackoff)(async () => {
                logger_1.default.info(`Extracting text from image: ${imagePath}`);
                const result = await (0, asyncUtils_1.withTimeout)(tesseract_js_1.default.recognize(imagePath, 'eng', {
                    logger: (m) => {
                        if (m.status === 'recognizing text') {
                            logger_1.default.debug(`OCR progress: ${Math.round(m.progress * 100)}%`);
                        }
                    },
                }), config_1.default.ocr.timeout, 'OCR extraction timeout');
                const text = result.data.text.trim();
                logger_1.default.info(`OCR extraction completed, extracted ${text.length} characters`);
                return text;
            }, 2, 1000);
        }
        catch (error) {
            logger_1.default.error('OCR extraction failed', error);
            throw error;
        }
    }
    async optimizeImage(imagePath, outputPath) {
        try {
            logger_1.default.info(`Optimizing image: ${imagePath}`);
            await (0, sharp_1.default)(imagePath)
                .resize(1920, 1080, {
                fit: 'inside',
                withoutEnlargement: true,
            })
                .grayscale()
                .normalize()
                .toFile(outputPath);
            logger_1.default.info(`Image optimized: ${outputPath}`);
        }
        catch (error) {
            logger_1.default.error('Image optimization failed', error);
            throw error;
        }
    }
    async validateImage(imagePath) {
        try {
            const metadata = await (0, sharp_1.default)(imagePath).metadata();
            return !!metadata.width && !!metadata.height;
        }
        catch (error) {
            logger_1.default.error('Image validation failed', error);
            return false;
        }
    }
    async getImageMetadata(imagePath) {
        try {
            return await (0, sharp_1.default)(imagePath).metadata();
        }
        catch (error) {
            logger_1.default.error('Failed to get image metadata', error);
            throw error;
        }
    }
}
exports.OCRService = OCRService;
exports.ocrService = new OCRService();
//# sourceMappingURL=ocr.service.js.map