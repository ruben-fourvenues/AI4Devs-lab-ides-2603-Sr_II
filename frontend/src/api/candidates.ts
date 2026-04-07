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

type ApiErrorJson = {
  error?: {
    code: string;
    message: string;
    details: unknown;
  };
};

export class CreateCandidateError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'CreateCandidateError';
    this.status = status;
    this.code = code;
    Object.setPrototypeOf(this, CreateCandidateError.prototype);
  }
}

function messageForApiResponse(
  status: number,
  code: string,
  apiMessage: string,
): string {
  switch (code) {
    case 'VALIDATION_ERROR':
      return 'Revisa los datos del formulario. Algunos campos no son válidos.';
    case 'CONFLICT':
      return 'Ya existe un candidato con este correo electrónico.';
    case 'PAYLOAD_TOO_LARGE':
      return 'El archivo del CV supera el tamaño máximo permitido (10 MiB).';
    case 'UNSUPPORTED_MEDIA_TYPE':
      return 'El CV debe ser un archivo PDF o DOCX.';
    case 'NOT_FOUND':
      return 'No se encontró el recurso solicitado.';
    case 'INTERNAL_ERROR':
      return 'Ha ocurrido un error en el servidor. Inténtalo de nuevo más tarde.';
    default:
      if (status >= 500) {
        return 'Ha ocurrido un error en el servidor. Inténtalo de nuevo más tarde.';
      }
      return apiMessage || 'No se pudo completar el registro.';
  }
}

export async function createCandidate(
  formData: FormData,
): Promise<CandidatePublic> {
  let res: Response;
  try {
    res = await fetch('/api/candidates', {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new CreateCandidateError(
      0,
      'NETWORK_ERROR',
      'No hay conexión con el servidor. Comprueba que el backend esté en marcha (puerto 3010).',
    );
  }

  if (res.status === 201) {
    return (await res.json()) as CandidatePublic;
  }

  let code = 'UNKNOWN';
  let apiMessage = '';
  const contentType = res.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      const body = (await res.json()) as ApiErrorJson;
      if (body.error) {
        code = body.error.code;
        apiMessage = body.error.message;
      }
    } catch {
      /* ignore */
    }
  }

  throw new CreateCandidateError(
    res.status,
    code,
    messageForApiResponse(res.status, code, apiMessage),
  );
}
