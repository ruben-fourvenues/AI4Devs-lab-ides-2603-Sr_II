import type { NextFunction, Request, Response } from 'express';
import fs from 'fs/promises';
import { ApiError } from '../errors/ApiError';
import { prisma } from '../prisma';
import { persistCvFile } from './candidateFileStorage';
import { toPublic } from './candidateMapper';
import { candidateFormSchema } from './candidateValidation';

export async function list(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const rows = await prisma.candidate.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(rows.map(toPublic));
  } catch (e) {
    next(e);
  }
}

export async function getById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id) || id < 1) {
      next(
        new ApiError(
          400,
          'VALIDATION_ERROR',
          'Invalid candidate id',
          null,
        ),
      );
      return;
    }

    const row = await prisma.candidate.findUnique({ where: { id } });
    if (!row) {
      next(new ApiError(404, 'NOT_FOUND', 'Candidate not found', null));
      return;
    }
    res.json(toPublic(row));
  } catch (e) {
    next(e);
  }
}

export async function create(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  let writtenAbsolutePath: string | null = null;

  try {
    const parsed = candidateFormSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new ApiError(
          400,
          'VALIDATION_ERROR',
          'Invalid form fields',
          parsed.error.flatten(),
        ),
      );
      return;
    }

    const data = parsed.data;
    const file = req.file;

    let cvDb:
      | {
          cvOriginalFileName: string;
          cvStoredFileName: string;
          cvRelativePath: string;
          cvMimeType: string;
          cvSizeBytes: number;
          cvUploadedAt: Date;
        }
      | undefined;

    if (file) {
      const persisted = await persistCvFile(file);
      writtenAbsolutePath = persisted.absolutePath;
      cvDb = persisted.db;
    }

    const candidate = await prisma.candidate.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        address: data.address,
        education: data.education,
        workExperience: data.workExperience,
        ...(cvDb ?? {}),
      },
    });

    res.status(201).json(toPublic(candidate));
  } catch (e) {
    if (writtenAbsolutePath) {
      await fs.unlink(writtenAbsolutePath).catch(() => undefined);
    }
    next(e);
  }
}
