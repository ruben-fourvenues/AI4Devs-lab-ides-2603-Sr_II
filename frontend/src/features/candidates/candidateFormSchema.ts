import { z } from 'zod';

export const candidateFormSchema = z.object({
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
});

export type CandidateFormValues = z.infer<typeof candidateFormSchema>;
