import type { Candidate } from '@prisma/client';

export type CandidatePublic = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: string;
  workExperience: string;
  createdAt: string;
  updatedAt: string;
  cv: {
    originalFileName: string;
    mimeType: string;
    sizeBytes: number;
    uploadedAt: string | null;
  } | null;
};

export function toPublic(candidate: Candidate): CandidatePublic {
  const hasCv =
    candidate.cvStoredFileName != null &&
    candidate.cvMimeType != null &&
    candidate.cvSizeBytes != null;

  return {
    id: candidate.id,
    firstName: candidate.firstName,
    lastName: candidate.lastName,
    email: candidate.email,
    phone: candidate.phone,
    address: candidate.address,
    education: candidate.education,
    workExperience: candidate.workExperience,
    createdAt: candidate.createdAt.toISOString(),
    updatedAt: candidate.updatedAt.toISOString(),
    cv: hasCv
      ? {
          originalFileName: candidate.cvOriginalFileName ?? '',
          mimeType: candidate.cvMimeType!,
          sizeBytes: candidate.cvSizeBytes!,
          uploadedAt: candidate.cvUploadedAt?.toISOString() ?? null,
        }
      : null,
  };
}
