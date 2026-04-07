# Ticket 3 — Frontend formulario candidato (US-01: Añadir candidato)

**Historia padre:** [01-user-story.md](./01-user-story.md)

## Objetivo

Crear la pantalla de formulario para capturar datos del candidato y un **botón o enlace visible** desde la página principal del dashboard del reclutador para acceder a esa pantalla.

## Alcance

- **Navegación:** entrada clara en la vista principal del dashboard (criterio 1 de la US) hacia la ruta del formulario (p. ej. `/candidates/new` o la convención de rutas del proyecto).
- **Formulario:** campos alineados con la US y con el contrato del API — nombre, apellido, correo, teléfono, dirección, educación, experiencia laboral; subida de CV en PDF o DOCX.
- **Validación en cliente:** email válido, obligatorios no vacíos, tipo/tamaño de archivo razonable antes de enviar (complementa la validación del servidor).
- **Feedback:** mensaje de confirmación tras alta exitosa (criterio 5); mensajes claros ante error de red o respuestas de error del servidor (criterio 6).
- **UX:** diseño con los componentes existentes (React + Shadcn); layout usable en distintos anchos de pantalla (criterio 7, en la medida del alcance del ticket).

## Criterios de aceptación de la US cubiertos aquí

- **1** (botón/enlace), **2** (formulario), **3** (validación cliente), **4** (selector de archivo CV), **5** (confirmación), **6** (errores en UI), **7** (responsive básico).

## Fuera de alcance de este ticket (opcional / fases posteriores)

- Autocompletado de educación/experiencia desde datos preexistentes (nota de la US).
- Accesibilidad avanzada (ARIA exhaustivo) salvo que el proyecto ya exija un checklist concreto.

## Dependencias

- **Ticket 2 (endpoint):** URL base, formato de body (JSON/multipart) y códigos de error acordados.

## Definición de hecho (orientativa)

- Flujo completo: dashboard → formulario → envío → confirmación o error visible.
- Integración real con el backend en entorno de desarrollo documentado.

## Plan de tareas (orden sugerido)

La especificación técnica consolidada está en [frontend-formulario-candidato.md](../docs/frontend-formulario-candidato.md).

### Fase A — Documentación (hacer antes de implementar)

| # | Tarea | Estado |
|---|--------|--------|
| A.1 | Redactar especificación frontend (rutas, campos, validación, errores, entorno). | Hecho → `ai/docs/frontend-formulario-candidato.md` |
| A.2 | Enlazar el ticket con la doc y el contrato API (`api-rest-candidatos.md`). | Hecho en este archivo y en la doc |

### Fase B — Implementación (después de la documentación)

| # | Tarea | Estado | Notas |
|---|--------|--------|--------|
| B.1 | Añadir enrutamiento (`react-router-dom`): rutas `/` y `/candidates/new`. | Hecho | `BrowserRouter` en `index.tsx`, `Routes` en `App.tsx`. |
| B.2 | Integrar stack UI: Tailwind + componentes estilo Shadcn. | Hecho | `tailwind.config.js`, `src/components/ui/*`. |
| B.3 | Dependencias de formulario: `react-hook-form`, `zod`, `@hookform/resolvers`. | Hecho | Resolvers v3 por Jest/CRA. |
| B.4 | Vista dashboard (`/`): CTA hacia `/candidates/new`. | Hecho | `DashboardPage.tsx`. |
| B.5 | Página formulario + archivo + validación cliente. | Hecho | `NewCandidatePage.tsx`, `candidateFormSchema.ts`. |
| B.6 | Cliente HTTP `fetch` + `FormData`. | Hecho | `api/candidates.ts`. |
| B.7 | Loading, éxito, error, responsive. | Hecho | Alertas, `isSubmitting`, layout `max-w` + grid. |
| B.8 | Tests RTL básicos. | Hecho | `src/App.test.tsx` (dashboard + ruta formulario). |

## Notas para profundizar antes de ejecutar

- Librería de formularios: **react-hook-form** + **Zod** (recomendado en reglas del proyecto); detalle en `ai/docs/frontend-formulario-candidato.md`.
- Tras éxito: **decisión MVP documentada** — mensaje en la misma página + enlace para volver o añadir otro; sin redirección automática obligatoria.
- Estados de carga: deshabilitar envío y/o spinner durante el POST (documentado en la misma especificación).
