import sharp from 'sharp';
export declare class OCRService {
    extractTextFromImage(imagePath: string): Promise<string>;
    optimizeImage(imagePath: string, outputPath: string): Promise<void>;
    validateImage(imagePath: string): Promise<boolean>;
    getImageMetadata(imagePath: string): Promise<sharp.Metadata>;
}
export declare const ocrService: OCRService;
//# sourceMappingURL=ocr.service.d.ts.map