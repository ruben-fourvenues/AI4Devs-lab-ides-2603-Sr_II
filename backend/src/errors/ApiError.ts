export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'INTERNAL_ERROR';

const API_ERROR_CODES = new Set<string>([
  'VALIDATION_ERROR',
  'NOT_FOUND',
  'CONFLICT',
  'PAYLOAD_TOO_LARGE',
  'UNSUPPORTED_MEDIA_TYPE',
  'INTERNAL_ERROR',
]);

/** Works across Jest/ts-jest module boundaries where `instanceof` can fail. */
export function isApiError(err: unknown): err is ApiError {
  if (err instanceof ApiError) {
    return true;
  }
  if (typeof err !== 'object' || err === null) {
    return false;
  }
  const o = err as Record<string, unknown>;
  return (
    o.name === 'ApiError' &&
    typeof o.statusCode === 'number' &&
    typeof o.code === 'string' &&
    API_ERROR_CODES.has(o.code) &&
    typeof o.message === 'string'
  );
}

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: ErrorCode,
    message: string,
    public readonly details: unknown = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
