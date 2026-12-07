# Microservicios Node.js

Proyecto desarrollado para la actividad de formación del SENA.
Implementa autenticación con correo y OAuth 2.0, gestión de personal y reportes PDF.

## Servicios

- srv-gestion: gestión de personas, teléfonos y redes sociales.
- srv-autenticacion: registro, verificación de correo e inicio de sesión.
- srv-reportes: generación de reportes PDF.

## Tecnologías

- Node.js
- Express
- PostgreSQL
- Supabase
- Git y GitHub

## Ramas

| Rama | Contenido | Puerto local |
|---|---|---|
| `main` | Documentación general, SQL, Postman y evidencias | - |
| `srv-autenticacion` | Registro, verificación, OAuth y JWT | 3001 |
| `srv-gestion` | Personas, teléfonos, redes y perfiles sociales | 3000 |
| `srv-reportes` | Generación de PDF desde datos de gestión | 3002 |

Las tres ramas de servicio se despliegan como aplicaciones independientes. Nunca se mezclan ni se fusionan entre sí.

## Variables de entorno

Todos los servicios usan `JWT_SECRET` con el mismo valor.

| Servicio | Variables principales |
|---|---|
| Autenticación | `PORT`, `API_URL`, `DATABASE_URL`, `JWT_SECRET`, `EMAILJS_*`, `GOOGLE_*`, `FACEBOOK_*`, `APP_REDIRECT_URL` |
| Gestión | `PORT`, `DATABASE_URL`, `JWT_SECRET` |
| Reportes | `PORT`, `JWT_SECRET`, `GESTION_URL`, `GESTION_TIMEOUT_MS` |

## Arranque local

```powershell
cd srv-autenticacion
npm install
npm start

cd ../srv-gestion
npm install
npm start

cd ../srv-reportes
npm install
npm start
```

## Integración

- Las rutas protegidas requieren `Authorization: Bearer <JWT>`.
- Los errores siguen el formato `{ "error": "mensaje", "detalles": [] }`.
- Reportes obtiene personas mediante HTTPS desde el servicio de gestión y no usa otra base de datos.
- La colección de Postman está en `postman/`.