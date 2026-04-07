import { z } from 'zod';

const nonEmptyTrimmed = z.string().trim().min(1, 'Must not be empty');

export const candidateFormSchema = z.object({
  firstName: nonEmptyTrimmed.max(255),
  lastName: nonEmptyTrimmed.max(255),
  email: z.string().trim().email('Invalid email').max(255),
  phone: nonEmptyTrimmed.max(64),
  address: nonEmptyTrimmed,
  education: nonEmptyTrimmed,
  workExperience: nonEmptyTrimmed,
});

export type CandidateFormInput = z.infer<typeof candidateFormSchema>;
