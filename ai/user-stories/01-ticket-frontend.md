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

| # | Tarea | Notas |
|---|--------|--------|
| B.1 | Añadir enrutamiento (`react-router-dom`): rutas `/` y `/candidates/new`. | El dashboard MVP puede ser una vista mínima con CTA. |
| B.2 | Integrar stack UI del proyecto: Tailwind + Shadcn (init según guías oficiales) y, si aplica, tema base. | El CRA actual no incluye Shadcn ni Tailwind aún. |
| B.3 | Dependencias de formulario: `react-hook-form`, `zod`, `@hookform/resolvers`. | Alineado con reglas del repo. |
| B.4 | Vista dashboard (`/`): botón o enlace visible hacia `/candidates/new`. | Criterio 1 US. |
| B.5 | Página formulario: campos del mapa en doc; input archivo PDF/DOCX; validación cliente. | `multipart/form-data` hacia `POST /api/candidates`. |
| B.6 | Cliente HTTP: `fetch` (o capa mínima) con `FormData`; manejo 201, JSON de error y errores de red. | Ver mapeo HTTP en la doc. |
| B.7 | UX: loading en envío, mensaje de éxito, mensajes de error; layout responsive básico. | Criterios 5–7 US. |
| B.8 | (Opcional) Tests RTL del formulario o del flujo de validación. | Según tiempo del sprint. |

## Notas para profundizar antes de ejecutar

- Librería de formularios: **react-hook-form** + **Zod** (recomendado en reglas del proyecto); detalle en `ai/docs/frontend-formulario-candidato.md`.
- Tras éxito: **decisión MVP documentada** — mensaje en la misma página + enlace para volver o añadir otro; sin redirección automática obligatoria.
- Estados de carga: deshabilitar envío y/o spinner durante el POST (documentado en la misma especificación).
