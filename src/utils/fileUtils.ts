import { randomUUID } from 'crypto';
import path from 'path';
import fs from 'fs';
import config from '../config';

export const generateFileName = (originalName: string): string => {
  const ext = path.extname(originalName);
  const timestamp = Date.now();
  const uuid = randomUUID();
  return `${timestamp}-${uuid}${ext}`;
};

export const ensureUploadDir = (): void => {
  if (!fs.existsSync(config.upload.directory)) {
    fs.mkdirSync(config.upload.directory, { recursive: true });
  }
};

export const getUploadPath = (filename: string): string => {
  return path.join(config.upload.directory, filename);
};

export const deleteFile = (filePath: string): void => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Failed to delete file:', error);
  }
};

export const isValidMimeType = (mimeType: string): boolean => {
  return config.upload.allowedMimeTypes.includes(mimeType);
};

export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};
