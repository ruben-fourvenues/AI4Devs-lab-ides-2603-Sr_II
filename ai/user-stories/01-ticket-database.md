# Ticket 1 — Base de datos (US-01: Añadir candidato)

**Historia padre:** [01-user-story.md](./01-user-story.md)

**Especificación de modelo (documentación):** [modelo-datos-candidato.md](../docs/modelo-datos-candidato.md)

## Objetivo

Documentar el modelo de datos del candidato y dejar la base de datos lista para conectar el backend (Prisma + PostgreSQL).

---

## Fase A — Documentación (en orden)

Realizar cada tarea antes de pasar a la siguiente. **Esta fase está completada** hasta donde aplica el estado del repositorio.

| # | Tarea | Estado |
|---|--------|--------|
| A.1 | **Decisiones de modelado:** educación/experiencia (MVP vs evolución), obligatoriedad de campos alineada a la US, unicidad de email. | Hecho → [§2.1 y §3](../docs/modelo-datos-candidato.md) |
| A.2 | **Tabla lógica de campos:** tipos, nullabilidad, notas para Prisma/PostgreSQL. | Hecho → [§3](../docs/modelo-datos-candidato.md) |
| A.3 | **Estrategia de CV:** dónde vive el binario, qué va en BD, MIME y tamaño máximo recomendado. | Hecho → [§2.2](../docs/modelo-datos-candidato.md) |
| A.4 | **Seguridad/privacidad e índices:** secretos, uploads, índice único en email. | Hecho → [§5](../docs/modelo-datos-candidato.md) |
| A.5 | **Diagrama ER** (Mermaid u otro) coherente con la tabla lógica. | Hecho → [§4](../docs/modelo-datos-candidato.md) |
| A.6 | **Conexión backend:** referencia a `DATABASE_URL` / Prisma sin valores sensibles. | Hecho → [§6](../docs/modelo-datos-candidato.md) |
| A.7 | **Enlazar este ticket** al documento único de modelo en `ai/docs`. | Hecho |

---

## Fase B — Implementación

| # | Tarea | Estado |
|---|--------|--------|
| B.1 | Actualizar `backend/prisma/schema.prisma` con el modelo `Candidate` según [modelo-datos-candidato.md](../docs/modelo-datos-candidato.md). | Hecho |
| B.2 | Crear y aplicar migración Prisma (`migrate dev` o flujo del proyecto). | Hecho → `backend/prisma/migrations/20260407193056_add_candidate/` |
| B.3 | Ejecutar `prisma generate` y comprobar que el backend compila/importa el cliente. | Hecho (`npm run build` OK) |
| B.4 | Plantilla de entorno con `DATABASE_URL` y `CV_UPLOAD_DIR`. | Hecho → `backend/env.example` (el repo ignora `**/.env.example`, por eso no se usa ese nombre). |
| B.5 | Directorio de uploads coherente con `CV_UPLOAD_DIR`. | Hecho → `backend/uploads/cvs/` con `.gitkeep` y `.gitignore` que excluye ficheros subidos. |

---

## Alcance (resumen)

- **Documentación del modelo:** ver `ai/docs/modelo-datos-candidato.md`.
- **CV (PDF/DOCX):** metadatos en BD, fichero en disco en MVP (detalle en el doc).
- **Implementación Prisma:** fase B completada (ver migración y `env.example`).
- **Seguridad / privacidad (base):** ver §5 del documento de modelo.

## Criterios de aceptación de la US cubiertos aquí (parcial)

- Base para **2** (datos del candidato), **4** (metadatos del CV según diseño) y **6** (errores de persistencia se manejan en backend/frontend en otros tickets).

## Fuera de alcance de este ticket

- Rutas HTTP, validación de negocio en API y UI.
- Autenticación de reclutador (si no está ya en el proyecto).

## Dependencias

- Ninguna respecto a los otros dos tickets; este ticket debe completarse antes del endpoint.

## Definición de hecho (global del ticket)

- Fase A: documento de modelo aprobado y enlazado desde aquí.
- Fase B: `schema.prisma` y migración versionada; `prisma generate` sin errores.

## Notas ya resueltas en documentación

- Educación y experiencia: texto largo en la fila del candidato (MVP); evolución descrita en el doc.
- Política de retención/borrado de CV: fuera del MVP de esquema; el borrado físico del fichero deberá alinearse con borrado lógico/físico del registro cuando se implemente.
