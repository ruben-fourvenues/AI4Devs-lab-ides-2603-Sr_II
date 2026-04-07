# API REST: candidatos (US-01, ticket endpoint)

Contrato acordado para implementar el ticket [01-ticket-endpoint.md](../user-stories/01-ticket-endpoint.md). Los campos de dominio deben coincidir con [modelo-datos-candidato.md](./modelo-datos-candidato.md) y con el modelo Prisma `Candidate`.

## 1. Convención general

| Aspecto | Decisión (MVP) |
|--------|----------------|
| Base URL local | `http://localhost:3010` (ver [README](../../README.md)) |
| Prefijo de recursos | `/api` |
| Recurso | `candidates` (plural, inglés en rutas y código) |
| Formato de éxito | JSON `application/json`; UTF-8 |
| Nombres en JSON | `camelCase`, alineados con Prisma (`firstName`, `workExperience`, etc.) |

**CORS (desarrollo):** el backend debe permitir al menos el origen del frontend CRA (`http://localhost:3000`), método y cabeceras necesarias para `POST` multipart y `GET`. En producción, restringir orígenes por variable de entorno.

**Proxy (opcional):** Create React App admite `proxy` en `package.json` hacia `http://localhost:3010` para evitar CORS en desarrollo; si no se usa proxy, el cliente puede llamar a la URL absoluta del backend siempre que CORS esté bien configurado.

**Cliente frontend (US-01):** rutas, `FormData`, validación en cliente y mapeo de errores HTTP están descritos en [frontend-formulario-candidato.md](./frontend-formulario-candidato.md).

## 2. DTO público (respuestas)

No se exponen datos internos de almacenamiento del fichero (`cvStoredFileName`, `cvRelativePath`). El cliente solo recibe metadatos seguros del CV.

**Objeto `CandidatePublic` (ejemplo lógico):**

| Campo | Tipo | Notas |
|-------|------|--------|
| `id` | number | Entero. |
| `firstName`, `lastName`, `email`, `phone` | string | |
| `address`, `education`, `workExperience` | string | Texto largo. |
| `createdAt`, `updatedAt` | string | ISO 8601 (formato JSON típico de `Date`). |
| `cv` | object \| null | Si no hay CV, `null`. |

**Objeto `cv` (si existe):**

| Campo | Tipo | Notas |
|-------|------|--------|
| `originalFileName` | string | Nombre sanitizado que se muestra al usuario. |
| `mimeType` | string | p. ej. `application/pdf`. |
| `sizeBytes` | number | |
| `uploadedAt` | string \| null | ISO 8601 si se rellena en servidor. |

## 3. Crear candidato

- **Método y ruta:** `POST /api/candidates`
- **Content-Type:** `multipart/form-data`
- **Campos de formulario (texto):** todos obligatorios salvo que en una iteración se acuerde lo contrario; alineados a la tabla del modelo:
  - `firstName`, `lastName`, `email`, `phone`, `address`, `education`, `workExperience`
- **Archivo opcional:** campo de fichero `cv`
  - **Tipos MIME permitidos:** `application/pdf`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
  - **Tamaño máximo:** 10 MiB (misma regla que en documentación de modelo)
- **Respuesta exitosa:** `201 Created` con cuerpo `CandidatePublic` del registro creado.
- **Persistencia del CV:** coherente con ticket de BD: fichero bajo `CV_UPLOAD_DIR`, metadatos en fila `Candidate` (ver modelo).

## 4. Listar candidatos

- **Método y ruta:** `GET /api/candidates`
- **Respuesta exitosa:** `200 OK` con JSON array de `CandidatePublic`.
- **Orden (MVP):** `createdAt` descendente (más recientes primero).
- **Paginación:** fuera del MVP del contrato; se puede añadir después (`limit`, `cursor`, etc.).

## 5. Detalle por id

- **Método y ruta:** `GET /api/candidates/:id`
- **Parámetro:** `id` numérico entero positivo.
- **Respuesta exitosa:** `200 OK` con `CandidatePublic`.
- **No encontrado:** `404` con cuerpo de error estándar (§6).

## 6. Validación (servidor)

| Regla | Comportamiento sugerido |
|-------|-------------------------|
| Campos de texto obligatorios vacíos o solo espacios | `400` |
| Email con formato inválido | `400` |
| Teléfono | No vacío; longitud acorde a BD (p. ej. ≤ 64 caracteres); formato flexible salvo reglas de producto más estrictas |
| CV: tipo no permitido | `415 Unsupported Media Type` o `400` con código estable |
| CV: tamaño mayor que 10 MiB | `413 Payload Too Large` o `400` con código estable |
| Email duplicado (violación única en BD) | `409 Conflict` |

## 7. Errores (cuerpo JSON)

Formato único para el cliente (sin stack traces ni detalles de BD internos):

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable summary in English for API consumers",
    "details": null
  }
}
```

- **`code`:** constante estable (p. ej. `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `PAYLOAD_TOO_LARGE`, `INTERNAL_ERROR`).
- **`message`:** mensaje seguro; en inglés en código/API según convención del repositorio.
- **`details`:** opcional; si se usa, estructura fija acordada (p. ej. lista de campos con error). Puede ser `null` en MVP.

**Códigos HTTP de referencia:**

| Código | Uso |
|--------|-----|
| 400 | Validación de entrada |
| 404 | Candidato no existe |
| 409 | Conflicto (email duplicado) |
| 413 | Fichero demasiado grande |
| 415 | Tipo de fichero no permitido |
| 500 | Error interno (mensaje genérico al cliente; detalle solo en logs) |

## 8. Límites en Express y despliegue

- Configurar límite de tamaño de cuerpo y de upload (p. ej. `multer` + `limits.fileSize`) en coherencia con **10 MiB**.
- Si hay reverse proxy (Nginx, etc.), alinear `client_max_body_size` (o equivalente) con el mismo límite.
- Los errores de disco lleno o fallos de escritura del CV deben mapearse a `500` con mensaje genérico y trazas solo en servidor.

## 9. Idempotencia y duplicados

- **No idempotencia por clave de cliente** en MVP: dos `POST` válidos con el mismo email no deben crear dos filas; la BD rechaza el segundo y la API responde `409`.
- Si en el futuro se desea idempotencia explícita, documentar cabecera o clave aparte.

## 10. Ejemplos con curl

**Crear sin CV:**

```bash
curl -s -X POST http://localhost:3010/api/candidates \
  -F "firstName=Ada" \
  -F "lastName=Lovelace" \
  -F "email=ada@example.com" \
  -F "phone=+34123456789" \
  -F "address=Calle 1" \
  -F "education=Self-studied" \
  -F "workExperience=Analytical engines"
```

**Crear con CV:**

```bash
curl -s -X POST http://localhost:3010/api/candidates \
  -F "firstName=Ada" \
  -F "lastName=Lovelace" \
  -F "email=ada2@example.com" \
  -F "phone=+34123456789" \
  -F "address=Calle 1" \
  -F "education=..." \
  -F "workExperience=..." \
  -F "cv=@./cv.pdf;type=application/pdf"
```

**Listar:**

```bash
curl -s http://localhost:3010/api/candidates
```

**Detalle:**

```bash
curl -s http://localhost:3010/api/candidates/1
```

## 11. OpenAPI / Swagger

El backend ya declara dependencias `swagger-jsdoc` y `swagger-ui-express`; publicar la especificación OpenAPI 3 y/o UI en una ruta (p. ej. `/api/docs`) queda como **tarea de implementación** opcional o de fase B del ticket, siempre que el contrato de este documento se respete.
