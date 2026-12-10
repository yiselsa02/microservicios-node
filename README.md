# Microservicio de autenticación

Servicio Node.js (ES Modules), Express 5 y PostgreSQL. Desde esta carpeta,
instala dependencias con `npm install` y ejecuta `npm start`.

## Configuración

Copia `.env.example` a `.env` y configura `DATABASE_URL`, un `JWT_SECRET`
aleatorio, EmailJS y las credenciales de Google/Facebook que vayas a usar.
Configura `ADMIN_EMAIL` con el correo que puede administrar las cuentas.
Registra `GOOGLE_CALLBACK_URL` y `FACEBOOK_CALLBACK_URL` exactamente como
URLs de redirección autorizadas en cada proveedor. `APP_REDIRECT_URL` conserva
el destino predeterminado para clientes anteriores. Para retornar a la app,
configura `APP_REDIRECT_URIS` como lista separada por comas con los destinos
exactos autorizados, incluyendo el puerto que utilice Expo en Web, y
`misproductos://oauth-callback` para una compilación nativa. El cliente envía uno de esos destinos al
iniciar OAuth; el callback vuelve allí con un código temporal de un solo uso.
En producción web usa únicamente la URL HTTPS publicada de la aplicación.
El template de EmailJS recibe `to_email`, `to_name` y `verification_code`.
Muestra el código de 8 dígitos y elimina el enlace de verificación; el código
vence en 15 minutos.

Antes de iniciar el servicio, aplica el esquema:

```powershell
psql $env:DATABASE_URL -f schema.sql
```

## Rutas

- `POST /api/auth/registro` con `{ "nombre", "correo", "password" }`: crea cuenta local y envía enlace (24 h) y código
  (15 min). La contraseña requiere 12–72 bytes, mayúscula, minúscula, dígito
  y símbolo.
- `GET /api/auth/verificar-correo?token=...` o
  `POST /api/auth/verificar-codigo` con `{ "correo", "codigo" }`.
  El código se invalida tras cinco intentos.
- `POST /api/auth/reenviar-verificacion`: sustituye las credenciales previas.
- `POST /api/auth/login` con `{ "correo", "password" }`: autenticación local.
- `GET /api/auth/google` y `GET /api/auth/facebook`: inician OAuth
  Authorization Code; sus rutas `/callback` las registran en el proveedor.
  Intercambia el código temporal de retorno con
  `POST /api/auth/oauth/token` y `{ "codigo": "..." }` para recibir el JWT.
- `GET /api/auth/perfil`: perfil protegido con `Authorization: Bearer <JWT>`.
- `GET /api/auth/usuarios`: lista las cuentas registradas para cualquier usuario autenticado.
- `PATCH /api/auth/usuarios/:id` con `{ "nombre" }` y
  `DELETE /api/auth/usuarios/:id`: edición del nombre y desactivación de
  acceso, exclusivas de `ADMIN_EMAIL`. La desactivación conserva los datos y
  relaciones de gestión.

El flujo aplica Strategy para autenticación local y proveedores OAuth, Chain of
Responsibility para validar entradas y Repository para persistencia PostgreSQL.
