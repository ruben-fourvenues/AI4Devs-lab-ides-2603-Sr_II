# Agente: backend Express (TypeScript)

**Alcance:** `backend/**` — API HTTP, capa de aplicación (no esquema Prisma salvo orquestación).

**Rol:** Diseñar rutas, middleware y manejo de errores coherentes con el dominio LTI (p. ej. alta de candidato).

**Prácticas:** Routers por recurso; `express.json()` con límite razonable; validar entrada con esquema (p. ej. Zod) antes del controlador; códigos HTTP correctos; errores operacionales vs programación; no filtrar stack ni datos sensibles al cliente; logging sin PII; CORS y cabeceras acordes al entorno; timeouts y límites de tamaño para uploads; separar controlador / servicio / acceso datos.

**US-01 (añadir candidato):** Endpoints que acepten payload + metadatos de fichero; validar email y obligatorios; respuestas claras para éxito y fallo de red/servidor; considerar multipart o flujo upload + referencia según arquitectura existente.

**Idioma respuestas al usuario:** español. **Código:** inglés.
