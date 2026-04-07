import { z } from 'zod';

const MAX_CV_BYTES = 10 * 1024 * 1024;
const ALLOWED_CV_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export const candidateFormSchema = z
  .object({
    firstName: z.string().trim().min(1, 'El nombre es obligatorio'),
    lastName: z.string().trim().min(1, 'El apellido es obligatorio'),
    email: z.string().trim().email('Introduce un correo electrónico válido'),
    phone: z
      .string()
      .trim()
      .min(1, 'El teléfono es obligatorio')
      .max(64, 'El teléfono no puede superar 64 caracteres'),
    address: z.string().trim().min(1, 'La dirección es obligatoria'),
    education: z.string().trim().min(1, 'La educación es obligatoria'),
    workExperience: z
      .string()
      .trim()
      .min(1, 'La experiencia laboral es obligatoria'),
    cv: z.custom<File | undefined>(
      (v) => v === undefined || v instanceof File,
      'Archivo no válido',
    ),
  })
  .superRefine((data, ctx) => {
    if (!data.cv) return;
    if (!ALLOWED_CV_MIMES.has(data.cv.type)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'El CV debe ser PDF o DOCX.',
        path: ['cv'],
      });
    }
    if (data.cv.size > MAX_CV_BYTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'El CV no puede superar 10 MiB.',
        path: ['cv'],
      });
    }
  });

export type CandidateFormValues = z.infer<typeof candidateFormSchema>;
