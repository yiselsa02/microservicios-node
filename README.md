# srv-gestion

Microservicio independiente para el CRUD de personas, teléfonos, redes sociales y perfiles sociales. Usa PostgreSQL en el esquema `personal_management`.

## Requisitos y ejecución

Node.js 20.12 o posterior.

```powershell
Copy-Item .env.example .env
npm install
npm start
```

Configure `PORT` (3000), `DATABASE_URL` (pooler Supabase con SSL), `JWT_SECRET` y `ADMIN_EMAIL`. El `JWT_SECRET` debe coincidir con el del microservicio de autenticación. Las operaciones que modifican datos requieren el correo configurado como administrador; las consultas siguen disponibles para cualquier usuario autenticado. No comparta ni suba `.env`.

Para inicializar el esquema, ejecute [schema.sql](./schema.sql) en PostgreSQL.

## Endpoints

Todas las rutas `/api/*` requieren `Authorization: Bearer <JWT>`.

| Método | Ruta | Acción |
|---|---|---|
| GET | `/` | Estado del servicio |
| GET | `/api/usuarios` | Lista personas activas |
| GET | `/api/usuarios/:id` | Persona con teléfonos y perfiles |
| GET | `/api/usuarios/reporte` | Personas activas con teléfonos (incluye inactivos) y perfiles |
| GET | `/api/usuarios/por-cuenta/:authUsuarioId` | Persona vinculada a una cuenta de autenticación |
| POST | `/api/usuarios` | Crea una persona |
| PUT/DELETE | `/api/usuarios/:id` | Actualiza o elimina lógicamente |
| GET/POST/PUT/DELETE | `/api/telefonos` | CRUD de teléfonos |
| GET | `/api/telefonos/usuario/:usuarioId` | Teléfonos de la persona |
| GET/POST/PUT/DELETE | `/api/redes-sociales` | CRUD de redes |
| GET/POST | `/api/perfiles-sociales` | Consulta y creación de perfiles |
| GET | `/api/perfiles-sociales/usuario/:usuarioId` | Perfiles de la persona |
| PUT/DELETE | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Actualiza o elimina una relación |

Las respuestas de error usan `{ "error": "mensaje", "detalles": [] }`. Los datos se validan en el servidor; la edad se calcula a partir de la fecha de nacimiento. `GET /api/usuarios/reporte` entrega los datos relacionados para `srv-reportes`.

## Diseño

Las rutas, controladores, validadores, repositorios y middleware están separados. `UsuarioRepository` encapsula las consultas parametrizadas PostgreSQL. `Chain of Responsibility` se utiliza en la cadena de validación del dominio.
