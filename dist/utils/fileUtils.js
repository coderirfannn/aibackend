"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatBytes = exports.isValidMimeType = exports.deleteFile = exports.getUploadPath = exports.ensureUploadDir = exports.generateFileName = void 0;
const crypto_1 = require("crypto");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const config_1 = __importDefault(require("../config"));
const generateFileName = (originalName) => {
    const ext = path_1.default.extname(originalName);
    const timestamp = Date.now();
    const uuid = (0, crypto_1.randomUUID)();
    return `${timestamp}-${uuid}${ext}`;
};
exports.generateFileName = generateFileName;
const ensureUploadDir = () => {
    if (!fs_1.default.existsSync(config_1.default.upload.directory)) {
        fs_1.default.mkdirSync(config_1.default.upload.directory, { recursive: true });
    }
};
exports.ensureUploadDir = ensureUploadDir;
const getUploadPath = (filename) => {
    return path_1.default.join(config_1.default.upload.directory, filename);
};
exports.getUploadPath = getUploadPath;
const deleteFile = (filePath) => {
    try {
        if (fs_1.default.existsSync(filePath)) {
            fs_1.default.unlinkSync(filePath);
        }
    }
    catch (error) {
        console.error('Failed to delete file:', error);
    }
};
exports.deleteFile = deleteFile;
const isValidMimeType = (mimeType) => {
    return config_1.default.upload.allowedMimeTypes.includes(mimeType);
};
exports.isValidMimeType = isValidMimeType;
const formatBytes = (bytes) => {
    if (bytes === 0)
        return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};
exports.formatBytes = formatBytes;
//# sourceMappingURL=fileUtils.js.map