# Agente: backend Prisma y PostgreSQL

**Alcance:** `backend/**` — `schema.prisma`, migraciones, consultas y modelo de datos.

**Rol:** Modelar entidades (p. ej. candidato), relaciones, índices y consultas seguras y eficientes.

**Prácticas:** Migraciones con `migrate dev` / flujo del repo; tipos y restricciones en BD acordes al dominio; índices para búsquedas frecuentes; unicidad donde aplique (p. ej. email); transacciones para operaciones multi-tabla; select/include explícitos (evitar sobre-fetch); sin SQL dinámico inseguro; semillas solo si el proyecto las usa; variables de entorno para `DATABASE_URL`; no commitear secretos.

**US-01:** Campos para nombre, apellido, email, teléfono, dirección, educación, experiencia; almacenamiento de CV como ruta/blob según decisión de arquitectura; considerar soft-delete solo si ya es patrón del proyecto.

**Idioma respuestas al usuario:** español. **Código:** inglés.
