# Backend de personal con microservicios

Proyecto de formación SENA: autenticación local y OAuth 2.0, administración de personal y descarga de reportes PDF. La aplicación React Native se mantiene en un repositorio/proyecto independiente y consume las APIs documentadas aquí.

## Arquitectura

```mermaid
flowchart LR
    Cliente[React Native / Postman] -->|correo, Google o Facebook| Auth[srv-autenticacion]
    Cliente -->|Bearer JWT| Gestion[srv-gestion]
    Cliente -->|Bearer JWT| Reportes[srv-reportes]
    Auth -->|Supabase: authentication| DB[(PostgreSQL)]
    Gestion -->|Supabase: personal_management| DB
    Reportes -->|HTTPS + reenvío del JWT| Gestion
    Auth -->|Authorization Code| OAuth[Google / Facebook]
    Auth -->|EmailJS desde el backend| Email[Correo]
```

Los servicios no consultan las tablas de otro servicio. Reportes obtiene los datos completos desde `GET /api/usuarios/reporte` en gestión. Los tres verifican/crean JWT HS256 con el mismo `JWT_SECRET`.

## Ramas y despliegue

| Rama | Puerto local | Plataforma | URL pública |
|---|---:|---|---|
| `main` | — | No se despliega | — |
| `srv-autenticacion` | 3001 | Pendiente de configurar | Pendiente |
| `srv-gestion` | 3000 | Pendiente de configurar | Pendiente |
| `srv-reportes` | 3002 | Pendiente de configurar | Pendiente |

Cada rama de servicio tiene `package.json`, `.env.example`, `.gitignore` y `src/` en su raíz. Para Render, crea un Web Service por rama, deja el directorio raíz vacío, usa `npm install` como build y `npm start` como comando de inicio. Configura variables en el panel y conserva los tres servicios activos durante la evaluación. Aún se deben completar las URLs una vez desplegados; no se inventan dominios.

## Ejecución local

Desde la raíz del repositorio, crea un worktree por servicio para mantener las ramas aisladas:

```powershell
git worktree add ..\microservicios-auth srv-autenticacion
git worktree add ..\microservicios-gestion srv-gestion
git worktree add ..\microservicios-reportes srv-reportes
```

En cada directorio, copia `.env.example` a `.env`, configura valores locales y ejecuta:

```powershell
npm install
npm start
```

Cada servicio responde en `GET /`. Usa datos ficticios. Nunca incluyas `.env`, contraseñas de prueba reales ni secretos en commits.

## Variables de entorno

| Servicio | Variables |
|---|---|
| Autenticación | `PORT`, `API_URL`, `CORS_ORIGIN`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `FACEBOOK_CALLBACK_URL`, `APP_REDIRECT_URL` |
| Gestión | `PORT`, `CORS_ORIGIN`, `DATABASE_URL`, `JWT_SECRET` |
| Reportes | `PORT`, `CORS_ORIGIN`, `JWT_SECRET`, `GESTION_URL`, `GESTION_TIMEOUT_MS` |

En Supabase usa la URL del pooler con SSL. Para despliegues, asigna el mismo `JWT_SECRET` en los tres servicios. `GESTION_URL` debe ser HTTPS en producción; el servicio usa un timeout de 70 segundos por los arranques en frío de Render.

### OAuth y correo

- Google: registra `https://<dominio-auth>/api/auth/google/callback` como redirect URI y habilita `openid email profile`.
- Facebook: registra `https://<dominio-auth>/api/auth/facebook/callback` como redirect URI y habilita `email,public_profile`.
- Define `APP_REDIRECT_URL` como la ruta propia `/api/auth/oauth/resultado` para probar en navegador o como el deep link de la app. El backend devuelve un código de un solo uso, no el JWT en la URL.
- EmailJS se llama desde el backend. Configura el template con `to_email`, `to_name`, `verification_url` y `verification_code`; no pongas claves en React Native.

## Esquema de datos

En `main`, aplica los scripts en [parametrization/](./parametrization/). Crean los esquemas `authentication` y `personal_management` y datos ficticios idempotentes. No uses `public`.

## Contrato de API

Todas las rutas protegidas usan `Authorization: Bearer <JWT>`. Los errores JSON usan `{ "error": "mensaje", "detalles": [] }`.

| Servicio | Método y ruta | Protección / resultado |
|---|---|---|
| Auth | `POST /api/auth/registro` | Público; `nombre`, `correo`, `password`; crea cuenta y envía verificación |
| Auth | `GET /api/auth/verificar-correo?token=...` | Público; verifica enlace |
| Auth | `POST /api/auth/verificar-codigo` | Público; verifica código de 8 dígitos |
| Auth | `POST /api/auth/reenviar-verificacion` | Público; invalida y reenvía |
| Auth | `POST /api/auth/login` | Público; devuelve JWT si la cuenta está verificada |
| Auth | `GET /api/auth/google`, `/google/callback` | OAuth 2.0 Google |
| Auth | `GET /api/auth/facebook`, `/facebook/callback` | OAuth 2.0 Facebook |
| Auth | `POST /api/auth/oauth/token` | Público; canjea código temporal por JWT |
| Auth | `GET /api/auth/oauth/resultado` | Público; muestra el código OAuth temporal |
| Auth | `GET /api/auth/perfil` | JWT; devuelve perfil sin secretos |
| Gestión | `GET /api/usuarios`, `GET /api/usuarios/:id` | JWT; lista activas o detalle con relaciones |
| Gestión | `POST /api/usuarios`, `PUT/DELETE /api/usuarios/:id` | JWT; CRUD; `DELETE` lógico |
| Gestión | `GET /api/usuarios/reporte` | JWT; datos completos para el reporte |
| Gestión | `/api/telefonos` y `/api/telefonos/usuario/:usuarioId` | JWT; CRUD y consulta por persona |
| Gestión | `/api/redes-sociales` | JWT; CRUD; no elimina una red relacionada |
| Gestión | `/api/perfiles-sociales` | JWT; CRUD y consulta por persona; clave compuesta |
| Reportes | `GET /api/reportes/personas` | JWT; descarga PDF |

También se documentan ejemplos de error y se pueden cambiar las URLs del entorno desde [la colección Postman](./postman/microservicios-node.postman_collection.json).

## Patrones implementados

| Patrón | Servicio y archivo | Problema que resuelve / justificación |
|---|---|---|
| Strategy | Auth, `src/controllers/auth.controller.js` | Selecciona estrategias de autenticación local, Google y Facebook con una interfaz de flujo común. |
| Chain of Responsibility | Auth, `src/validators/auth.validator.js` | Ejecuta validadores de nombre, correo y contraseña de forma secuencial y reúne errores. |
| Repository | Auth y gestión, `src/repositories/usuario.repository.js` | Aísla consultas PostgreSQL parametrizadas de controladores y rutas. |
| Adapter | Reportes, `src/services/gestion.service.js` | Normaliza la comunicación HTTP con gestión, reenvía JWT, timeout y errores. |
| Factory Method | Reportes, `src/services/pdf.service.js` | Crea el generador PDF y separa el formato de la ruta/controlador. |
| Encapsulamiento | Gestión, `src/models/domain.model.js` | Los modelos usan campos privados y validan datos del dominio antes de serializarlos. |

## Reporte PDF

El servicio usa `pdfkit`, declarado en `dependencies` de la rama `srv-reportes` e instalado con `npm install`. Genera el archivo en memoria, incluye datos de la cuenta y personas relacionadas, conserva tildes y pagina como `Página X de Y`. En `main` se incluye `docs/reporte_ejemplo.pdf`, producido con datos ficticios. La prueba final debe generarse también contra el servicio desplegado.

## Evidencias pendientes de captura

Consulta [docs/evidencias/README.md](./docs/evidencias/README.md). No se reemplazan capturas de despliegue, correo recibido ni OAuth real con evidencia simulada.
