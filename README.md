# Microservicios Node.js
Proyecto desarrollado para la actividad de formación del SENA.
Incluye autenticación con correo y OAuth 2.0, gestión de personal y reportes PDF.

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

| Rama | Contenido | Puerto |
|---|---|---|
| `main` | README, SQL, Postman y evidencias | - |
| `srv-autenticacion` | Registro, verificación, OAuth y JWT | 3001 |
| `srv-gestion` | Personas, teléfonos, redes y perfiles | 3000 |
| `srv-reportes` | Reporte PDF por HTTPS | 3002 |

## Variables

Los tres servicios usan el mismo `JWT_SECRET`. Autenticación requiere además las variables `DATABASE_URL`, `EMAILJS_*`, `GOOGLE_*`, `FACEBOOK_*` y `APP_REDIRECT_URL`. Reportes requiere `GESTION_URL` y `GESTION_TIMEOUT_MS`.

## Instalación

```powershell
cd srv-autenticacion
npm install
npm start
```

Cada rama de servicio se despliega por separado. Las respuestas y errores usan JSON; el PDF usa `application/pdf`.