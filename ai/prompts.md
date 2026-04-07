# Conversación 1: Crear agentes

Empieza creando los agentes que necesitamos para el proyecto:
- Backend especializado en Express
- Backend especializado en Prisma y Postgres
- Frontend especializado en React y Shadcn UI

Cada agente debe tener conocimientos de buenas prácticas de sus disciplinas.

---

Añade las reglas con globs

# Conversación 2: Dividir User Story en tickets

Divide la user story [01-user-story.md](/ai/user-stories/01-user-story.md) en los siguientes 3 tickets para resolverlos posteriormente:
  1. Base de datos: Documenta el modelo de la base de datos y haz lo que tengas que hacer para dejarla a punto para conectarla con el backend.
  2. Endpoint: Prepara el endpoint para guardar o leer candidatos.
  3. Frontend: Crea un formulario para rellenar los datos del candidato. También debe haber un botón para acceder a esa página de formulario.

Profundizaremos en cada ticket antes de ejecutarlas.

# Conversación 3: Documentar e implementar primer ticket

Tienes que dividir @ai/user-stories/01-ticket-database.md en varias tareas pequeñas para afrontarlas en orden. Primero haz las tareas de documentación y cuando esté hecha la documentación haremos las tareas para implementar el ticket.

---

Ahora haz la implementación basada en los archivos que has creado.

# Conversación 4: Documentar e implementar segundo ticket

Tienes que dividir @ai/user-stories/01-ticket-endpoint.md en varias tareas pequeñas para afrontarlas en orden. Primero haz las tareas de documentación y cuando esté hecha la documentación haremos las tareas para implementar el ticket.

---

Ahora haz la implementación basada en los archivos que has creado.

# Conversación 5: Documentar e implementar tercer ticket

Tienes que dividir @ai/user-stories/01-ticket-frontend.md en varias tareas pequeñas para afrontarlas en orden. Primero haz las tareas de documentación y cuando esté hecha la documentación haremos las tareas para implementar el ticket.

---

Ahora haz la implementación basada en los archivos que has creado.

---

Ejecuta el frontend en el puerto 3020 en lugar del puerto 3000

# Conversación 6: Perfilar

Quita la posibilidad de subir un archivo como currículum y comprueba que el formulario se envía correctamente al backend y se guarda en base de datos.