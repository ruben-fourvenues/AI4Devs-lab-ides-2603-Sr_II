# Frontend: formulario de alta de candidato (US-01, ticket frontend)

Especificación para implementar [01-ticket-frontend.md](../user-stories/01-ticket-frontend.md). El contrato HTTP y los DTO están en [api-rest-candidatos.md](./api-rest-candidatos.md); el modelo de dominio en [modelo-datos-candidato.md](./modelo-datos-candidato.md).

## 1. Estado actual del repositorio (abril 2026)

- El `frontend` es Create React App con TypeScript; rutas con `react-router-dom` v6, estilos con Tailwind 3 y componentes UI alineados con Shadcn (Radix Label/Slot, `cva`, tokens CSS en `index.css`).
- Formulario de alta: `react-hook-form` + Zod 3 + `@hookform/resolvers` v3 (v5 rompe Jest en CRA al resolver Zod como ESM). Proxy en `frontend/package.json` hacia `http://localhost:3010` para `/api`.

## 2. Rutas y navegación (decisión para implementación)

| Ruta propuesta | Vista | Notas |
|----------------|--------|--------|
| `/` | Dashboard del reclutador (MVP) | Punto de entrada; debe incluir CTA visible hacia el alta de candidato (criterio 1 US). |
| `/candidates/new` | Formulario de nuevo candidato | Coincide con la sugerencia del ticket; enlazar desde el dashboard con `Link` o botón equivalente. |

**Enrutador:** usar `react-router-dom` v6+ en el árbol bajo `ReactDOM.createRoot` (p. ej. `BrowserRouter` en `index.tsx` o `App.tsx`).

## 3. Mapa formulario ↔ API

Envío: `POST /api/candidates` con `multipart/form-data` (ver sección 3 de [api-rest-candidatos.md](./api-rest-candidatos.md)).

| Campo UI (etiqueta sugerida ES) | Nombre en `FormData` | Obligatorio cliente |
|---------------------------------|----------------------|---------------------|
| Nombre | `firstName` | Sí |
| Apellido | `lastName` | Sí |
| Correo | `email` | Sí |
| Teléfono | `phone` | Sí |
| Dirección | `address` | Sí |
| Educación | `education` | Sí |
| Experiencia laboral | `workExperience` | Sí |
| CV (archivo) | `cv` | No |

**Tipos de archivo aceptados en cliente (alineado con API):**

- `application/pdf`
- `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (DOCX)

**Tamaño máximo en cliente:** 10 MiB (misma regla que servidor); rechazar antes de enviar con mensaje claro.

**URL base en desarrollo:** `http://localhost:3010` (puerto del README). Opciones:

- **Proxy CRA:** campo `proxy` en `frontend/package.json` apuntando a `http://localhost:3010` y peticiones relativas `/api/candidates`; o
- **URL absoluta** si CORS en el backend permite `http://localhost:3020`.

## 4. Validación en cliente (complementa servidor)

| Regla | Comportamiento sugerido |
|-------|-------------------------|
| Campos de texto obligatorios | No vacíos ni solo espacios (trim). |
| Email | Formato válido (regex o validador estándar). |
| Teléfono | No vacío; longitud razonable (p. ej. ≤ 64 caracteres, coherente con API). |
| CV | Si hay archivo: extensión/MIME coherente con la lista permitida y tamaño ≤ 10 MiB. |

Biblioteca recomendada en el proyecto: **Zod** + **react-hook-form** (`@hookform/resolvers/zod`) para un solo esquema compartible con mensajes de error por campo.

## 5. Estados de UI y flujo post-éxito

| Estado | Comportamiento |
|--------|----------------|
| Envío en curso | Deshabilitar envío y/o mostrar indicador de carga; evitar doble POST. |
| Éxito (`201`) | Mensaje de confirmación visible (criterio 5). **Decisión MVP:** mostrar mensaje en la misma página y ofrecer enlace o botón para “Añadir otro” o “Volver al inicio”; no es obligatorio redirigir automáticamente. |
| Error de red | Mensaje claro (sin stack); opción de reintentar si encaja con el diseño (criterio 6). |
| Error JSON del servidor | Parsear `{ error: { code, message, details } }` cuando el cuerpo sea JSON; mostrar `message` o un texto localizado según `code` si se prefiere UX en español. |

## 6. Mapeo códigos HTTP / `error.code` → mensaje usuario (orientativo)

Alineado con [api-rest-candidatos.md](./api-rest-candidatos.md) §6–7. Los textos al usuario pueden estar en español aunque `message` de la API venga en inglés.

| HTTP / contexto | `code` típico | Acción UI |
|-----------------|---------------|-----------|
| 400 | `VALIDATION_ERROR` | Resaltar campos o mostrar resumen según `details` si existiera. |
| 404 | `NOT_FOUND` | Poco frecuente en POST de creación; manejo genérico. |
| 409 | `CONFLICT` | Email duplicado: mensaje explícito. |
| 413 | `PAYLOAD_TOO_LARGE` (o equivalente) | CV demasiado grande. |
| 415 | (validación tipo fichero) | Tipo de CV no permitido. |
| 500 | `INTERNAL_ERROR` | Mensaje genérico; no exponer detalle técnico. |
| Respuesta no JSON / parse error | — | Mensaje de error genérico o de red. |

## 7. Layout y componentes

- Usar **Shadcn UI** para inputs, botón primario, alertas/toast o `Card` según se configure el proyecto.
- Formulario en una columna en móvil; en pantallas anchas se puede usar ancho máximo legible (p. ej. `max-w-*` con Tailwind).
- El input de archivo debe ser usable con teclado donde sea posible; label asociado al control.

## 8. Entorno de desarrollo y verificación manual

1. Backend en `http://localhost:3010` con endpoint `POST /api/candidates` operativo (ticket endpoint).
2. Frontend en `http://localhost:3020`; confirmar CORS o proxy.
3. Flujo: abrir `/` → CTA → `/candidates/new` → enviar con y sin CV → comprobar 201 y mensaje de éxito; probar email duplicado (409) y fichero grande (413) si el backend los expone.

## 9. Fuera de alcance de este ticket (recordatorio)

Autocompletado de educación/experiencia; ARIA exhaustivo salvo estándar del repo.
