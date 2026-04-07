# Modelo de datos: candidato (US-01)

Documento de diseño para el ticket [01-ticket-database.md](../user-stories/01-ticket-database.md). La implementación en Prisma se hará en la fase B del mismo ticket.

## 1. Alcance

Una entidad principal **Candidate** que almacena los datos del formulario de alta de candidato y metadatos del CV cuando el reclutador adjunta un archivo.

## 2. Decisiones de modelado

### 2.1 Educación y experiencia laboral

- **Decisión (MVP):** campos de texto largo (`TEXT` en PostgreSQL) en la misma fila del candidato: `education` y `workExperience`.
- **Motivo:** la US pide capturar la información sin exigir aún normalización ni autocompletado desde catálogos; reduce complejidad del primer incremento.
- **Evolución posible:** tablas relacionadas (`EducationEntry`, `WorkExperience`) o JSON estructurado si el producto exige informes por titulación o empresa.

### 2.2 CV (PDF o DOCX)

- **Decisión (MVP):** almacenamiento del **fichero en sistema de archivos local** del servidor (directorio configurable, p. ej. variable de entorno `CV_UPLOAD_DIR`), y en base de datos solo **metadatos** del archivo.
- **Motivo:** encaja con un entorno de laboratorio y un solo backend sin dependencia de proveedor cloud; fácil de sustituir por almacenamiento objeto (S3, GCS, Azure Blob) más adelante guardando la clave del objeto en lugar de la ruta local.
- **Metadatos en BD (propuesta):**

  | Campo (nombre lógico)   | Descripción |
  |-------------------------|-------------|
  | `cvOriginalFileName`    | Nombre que envió el cliente (sanitizado en aplicación). |
  | `cvStoredFileName`      | Nombre único en disco (p. ej. UUID + extensión) para evitar colisiones y path traversal. |
  | `cvRelativePath`        | Ruta relativa al directorio de uploads (o ruta absoluta si se acuerda explícitamente en implementación). |
  | `cvMimeType`            | `application/pdf` o tipo DOCX permitido. |
  | `cvSizeBytes`           | Tamaño del archivo. |
  | `cvUploadedAt`          | Marca temporal de la subida (opcional si `createdAt` del candidato basta). |

- **Si no hay CV:** todos los campos anteriores quedan `NULL`.
- **Tipos MIME permitidos (MVP):** `application/pdf`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (DOCX).
- **Tamaño máximo recomendado:** 10 MiB por fichero (límite a replicar en Express y en validación de producto; ajustable).

### 2.3 Identificador y unicidad

- Clave primaria numérica autoincremental `id` (alineado con el modelo `User` existente).
- **Email único** a nivel de base de datos: `email` con restricción `UNIQUE` para evitar duplicados concurrentes.

## 3. Entidad Candidate — tabla lógica

| Campo              | Tipo lógico     | Obligatorio | Notas |
|--------------------|-----------------|-------------|--------|
| `id`               | entero          | sí          | PK, autogenerado. |
| `firstName`        | texto           | sí          | Nombre. |
| `lastName`         | texto           | sí          | Apellido. |
| `email`            | texto           | sí          | Formato validado en API; único en BD. |
| `phone`            | texto           | sí          | Formato validado en API (flexible: E.164 o texto según reglas de producto). |
| `address`          | texto largo     | sí          | Dirección. |
| `education`        | texto largo     | sí          | Educación. |
| `workExperience`   | texto largo     | sí          | Experiencia laboral. |
| `cvOriginalFileName` | texto         | no          | Solo si hay CV. |
| `cvStoredFileName` | texto           | no          | Solo si hay CV. |
| `cvRelativePath`   | texto           | no          | Solo si hay CV. |
| `cvMimeType`       | texto           | no          | Solo si hay CV. |
| `cvSizeBytes`      | entero          | no          | Solo si hay CV. |
| `cvUploadedAt`     | fecha/hora      | no          | Opcional. |
| `createdAt`        | fecha/hora      | sí          | Alta del registro. |
| `updatedAt`        | fecha/hora      | sí          | Última modificación. |

Los requisitos de “obligatorio” en formulario/API pueden refinar longitudes mínimas; la BD puede usar `TEXT` para campos largos y `VARCHAR` acotado donde aporte claridad (p. ej. email).

## 4. Diagrama ER (MVP)

```mermaid
erDiagram
    Candidate {
        int id PK
        string firstName
        string lastName
        string email UK
        string phone
        text address
        text education
        text workExperience
        string cvOriginalFileName "nullable"
        string cvStoredFileName "nullable"
        string cvRelativePath "nullable"
        string cvMimeType "nullable"
        int cvSizeBytes "nullable"
        datetime cvUploadedAt "nullable"
        datetime createdAt
        datetime updatedAt
    }
```

No hay relación con `User` en este MVP salvo que el producto exija vincular el alta a un reclutador; en ese caso se añadiría `recruiterId` FK en una iteración posterior.

## 5. Seguridad y privacidad (base de datos y ficheros)

- No incluir credenciales ni `DATABASE_URL` reales en el repositorio; usar variables de entorno locales.
- El directorio de uploads no debe ser servido como estático público sin control de acceso; la descuesta del CV debería ir por endpoint autenticado cuando exista auth (fuera del alcance estricto del ticket de BD).
- Sanitizar nombres de archivo y validar extensión y MIME en servidor; nunca concatenar rutas desde entrada del usuario sin normalizar.
- Índice único en `email`; índice en `createdAt` opcional si se listan candidatos ordenados por fecha.

## 6. Conexión con el backend (Prisma + PostgreSQL)

- El datasource ya definido en `backend/prisma/schema.prisma` usa `env("DATABASE_URL")` apuntando a PostgreSQL.
- Cada desarrollador debe definir `DATABASE_URL` (o las variables que compongan la URL en su `.env`) según su instancia local; no documentar valores secretos en git.
- Plantilla local: `backend/env.example` incluye `DATABASE_URL` y `CV_UPLOAD_DIR` (ruta por defecto recomendada `./uploads/cvs` relativa al cwd del backend).

## 7. Implementación en el repositorio (fase B)

- Modelo `Candidate` en `backend/prisma/schema.prisma` (`@@map("candidates")`, índice en `createdAt`, `email` único).
- Migración aplicada en desarrollo: `backend/prisma/migrations/20260407193056_add_candidate/` (si era la primera migración del proyecto, el SQL incluye también la tabla `User` para alinear BD vacía con el esquema).
- Ficheros CV en disco: directorio `backend/uploads/cvs/` (contenido ignorado en git salvo `.gitkeep`).
- Comandos útiles desde `backend/`: `npx prisma migrate dev`, `npm run prisma:generate` si existe el script, o `npx prisma generate`.

## 8. Contrato HTTP (ticket endpoint)

Las rutas, DTO público, validación y ejemplos `curl` para crear/listar/detalle están descritos en [api-rest-candidatos.md](./api-rest-candidatos.md) (ticket [01-ticket-endpoint.md](../user-stories/01-ticket-endpoint.md)).
