import { randomUUID } from 'crypto';
import type { Express } from 'express';
import fs from 'fs';
import fsPromises from 'fs/promises';
import path from 'path';
import { ApiError } from '../errors/ApiError';

const MIME_TO_EXT: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

export function getCvUploadDir(): string {
  const raw = process.env.CV_UPLOAD_DIR || './uploads/cvs';
  return path.resolve(process.cwd(), raw);
}

export function ensureCvUploadDirSync(): void {
  fs.mkdirSync(getCvUploadDir(), { recursive: true });
}

function sanitizeOriginalFileName(name: string): string {
  const base = path.basename(name).replace(/[^\w.\-()+ ]/g, '_').slice(0, 255);
  return base || 'upload';
}

export async function persistCvFile(file: Express.Multer.File): Promise<{
  absolutePath: string;
  db: {
    cvOriginalFileName: string;
    cvStoredFileName: string;
    cvRelativePath: string;
    cvMimeType: string;
    cvSizeBytes: number;
    cvUploadedAt: Date;
  };
}> {
  const ext = MIME_TO_EXT[file.mimetype];
  if (!ext) {
    throw new ApiError(
      415,
      'UNSUPPORTED_MEDIA_TYPE',
      'CV must be a PDF or DOCX file',
      null,
    );
  }

  const dir = getCvUploadDir();
  await fsPromises.mkdir(dir, { recursive: true });
  const storedFileName = `${randomUUID()}${ext}`;
  const absolutePath = path.join(dir, storedFileName);
  await fsPromises.writeFile(absolutePath, file.buffer);

  const uploadedAt = new Date();
  return {
    absolutePath,
    db: {
      cvOriginalFileName: sanitizeOriginalFileName(file.originalname),
      cvStoredFileName: storedFileName,
      cvRelativePath: storedFileName,
      cvMimeType: file.mimetype,
      cvSizeBytes: file.size,
      cvUploadedAt: uploadedAt,
    },
  };
}
