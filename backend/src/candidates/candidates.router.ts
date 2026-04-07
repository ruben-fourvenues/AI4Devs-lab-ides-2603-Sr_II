import { Router } from 'express';
import multer from 'multer';
import { ApiError } from '../errors/ApiError';
import * as candidatesController from './candidates.controller';

const ALLOWED_CV_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (ALLOWED_CV_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new ApiError(
          415,
          'UNSUPPORTED_MEDIA_TYPE',
          'CV must be a PDF or DOCX file',
          null,
        ),
      );
    }
  },
});

const router = Router();

router.get('/', candidatesController.list);
router.get('/:id', candidatesController.getById);
router.post('/', upload.single('cv'), candidatesController.create);

export default router;
