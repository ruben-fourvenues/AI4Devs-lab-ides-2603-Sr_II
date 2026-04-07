# Ticket 2 — Endpoint candidatos (US-01: Añadir candidato)

**Historia padre:** [01-user-story.md](./01-user-story.md)

**Contrato API (documentación):** [api-rest-candidatos.md](../docs/api-rest-candidatos.md)

**Modelo de datos:** [modelo-datos-candidato.md](../docs/modelo-datos-candidato.md)

## Objetivo

Exponer en el backend operaciones para **guardar** y **leer** candidatos, alineadas con el modelo acordado en el ticket de base de datos.

---

## Fase A — Documentación (en orden)

Realizar cada tarea antes de pasar a la siguiente. **Esta fase está completada** respecto al estado del repositorio al redactar el contrato.

| # | Tarea | Estado |
|---|--------|--------|
| A.1 | **Convención de API:** prefijo `/api`, recurso `candidates`, puerto 3010, notas CORS y proxy frente al frontend CRA. | Hecho → [§1](../docs/api-rest-candidatos.md) |
| A.2 | **DTO público:** qué se expone en JSON y qué queda oculto (rutas internas de CV). | Hecho → [§2](../docs/api-rest-candidatos.md) |
| A.3 | **Crear candidato:** `POST /api/candidates`, `multipart/form-data`, campos, CV opcional, `201` y cuerpo. | Hecho → [§3](../docs/api-rest-candidatos.md) |
| A.4 | **Listar y detalle:** `GET /api/candidates`, `GET /api/candidates/:id`, orden MVP. | Hecho → [§4–5](../docs/api-rest-candidatos.md) |
| A.5 | **Validación y límites:** email, obligatorios, MIME/tamaño CV, límites Express y proxy. | Hecho → [§6 y §8](../docs/api-rest-candidatos.md) |
| A.6 | **Errores:** formato JSON estable, códigos HTTP, mensajes seguros; email duplicado → `409`. | Hecho → [§7](../docs/api-rest-candidatos.md) |
| A.7 | **Duplicados e idempotencia:** decisión MVP (unicidad por email, sin idempotencia de cliente). | Hecho → [§9](../docs/api-rest-candidatos.md) |
| A.8 | **Ejemplos ejecutables:** `curl` para crear (con/sin CV), listar y detalle. | Hecho → [§10](../docs/api-rest-candidatos.md) |
| A.9 | **OpenAPI/Swagger:** posición respecto al contrato (implementación en fase B u opcional). | Hecho → [§11](../docs/api-rest-candidatos.md) |
| A.10 | **Enlazar este ticket** al documento único de API en `ai/docs`. | Hecho |

---

## Fase B — Implementación

Código principal: `backend/src/candidates/`, `backend/src/middleware/errorHandler.ts`, `backend/src/prisma.ts`, montaje en `backend/src/index.ts`. Tests: `backend/src/tests/app.test.ts`, variables de entorno de prueba en `backend/jest.setup.ts`.

| # | Tarea | Estado |
|---|--------|--------|
| B.1 | Router `candidates` y montaje bajo `/api` en Express; middleware JSON solo donde aplique (no sustituye multipart en POST). | Hecho |
| B.2 | `POST /api/candidates`: parseo multipart, validación, escritura en Prisma, guardado de fichero bajo `CV_UPLOAD_DIR` si hay CV. | Hecho |
| B.3 | `GET /api/candidates` y `GET /api/candidates/:id` devolviendo el DTO público documentado. | Hecho |
| B.4 | Mapeo de errores (validación, Prisma `P2002`, tamaño/MIME, 500 genérico) al formato §7 del contrato. | Hecho |
| B.5 | CORS para `http://localhost:3020` en desarrollo (y/o documentar `proxy` en frontend). | Hecho |
| B.6 | Pruebas automatizadas mínimas (p. ej. supertest) o manuales según estándar del repo; alinear test existente de `GET /` con el mensaje real del servidor. | Hecho |
| B.7 | Opcional: exponer OpenAPI/Swagger UI alineado con [§11](../docs/api-rest-candidatos.md). | Pendiente |

---

## Alcance

- **Crear candidato:** endpoint que persista los campos del formulario y asocie el CV según [modelo-datos-candidato.md](../docs/modelo-datos-candidato.md) (MVP: multipart en una sola petición).
- **Leer candidatos:** listado y detalle por id según contrato.
- **Validación:** formato de email, campos obligatorios, tipos y tamaño de archivo para CV (PDF/DOCX); respuestas HTTP coherentes (4xx/5xx) y cuerpo de error usable por el cliente.
- **Errores:** manejo de fallos de base de datos o almacenamiento de ficheros con mensajes seguros (sin filtrar detalles internos al cliente).

## Criterios de aceptación de la US cubiertos aquí (parcial)

- Soporte a **2**, **3** (validación servidor), **4** (recepción y persistencia del CV según diseño), **5** (la confirmación final puede mostrarse en frontend; el backend debe confirmar éxito con respuesta clara), **6** (errores estructurados).

## Fuera de alcance de este ticket

- Maquetación del formulario y navegación desde el dashboard (ticket frontend).
- Autocompletado de educación/experiencia (nota de la US; opcional en fases posteriores).

## Dependencias

- **Ticket 1 (base de datos):** modelo y migraciones listos; política de CV definida.

## Definición de hecho (orientativa)

- Endpoints documentados o descritos brevemente (ruta, método, payload, códigos de respuesta) → **cubierto por** [api-rest-candidatos.md](../docs/api-rest-candidatos.md).
- Pruebas manuales o automatizadas mínimas según estándar del repo → fase B.
- CORS y prefijos de API coherentes con el frontend existente → fase B + §1 del contrato.

## Notas ya resueltas en documentación

- Contrato exacto del API (payload, códigos, errores, curl): [api-rest-candidatos.md](../docs/api-rest-candidatos.md).
- Límite de tamaño de subida en Express y en proxy: [§8](../docs/api-rest-candidatos.md).
- Idempotencia / duplicados por email: [§9](../docs/api-rest-candidatos.md); respuesta `409` en conflicto de unicidad.
