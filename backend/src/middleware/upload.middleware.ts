import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Request } from 'express';
import { config } from '../config/environment.js';
import fs from 'fs';

const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'
];

const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/quicktime',
  'video/x-msvideo',
  'video/webm'
];

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp'
];

// Ensure upload directories exist
const documentsDir = path.join(config.upload.dir, 'documents');
const videosDir = path.join(config.upload.dir, 'videos');
const imagesDir = path.join(config.upload.dir, 'images');

[documentsDir, videosDir, imagesDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const documentStorage = multer.diskStorage({
  destination: (_req: Request, _file, cb) => {
    cb(null, documentsDir);
  },
  filename: (_req: Request, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  }
});

const videoStorage = multer.diskStorage({
  destination: (_req: Request, _file, cb) => {
    cb(null, videosDir);
  },
  filename: (_req: Request, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  }
});

const imageStorage = multer.diskStorage({
  destination: (_req: Request, _file, cb) => {
    cb(null, imagesDir);
  },
  filename: (_req: Request, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  }
});

const documentFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  if (ALLOWED_DOCUMENT_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}. Allowed types: PDF, DOCX, DOC, TXT, PPTX`));
  }
};

const videoFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  if (ALLOWED_VIDEO_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}. Allowed types: MP4, MOV, AVI, WebM`));
  }
};

const imageFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}. Allowed types: JPEG, PNG, GIF, WebP`));
  }
};

export const uploadDocument = multer({
  storage: documentStorage,
  limits: {
    fileSize: config.upload.maxFileSize
  },
  fileFilter: documentFileFilter
});

export const uploadVideo = multer({
  storage: videoStorage,
  limits: {
    fileSize: config.upload.maxFileSize * 2 // Allow larger video files
  },
  fileFilter: videoFileFilter
});

export const uploadImage = multer({
  storage: imageStorage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB for images
  },
  fileFilter: imageFileFilter
});
