# Microservicio de reportes

Servicio Node.js/Express que consulta personas en `srv-gestion` y genera reportes PDF. No usa una base de datos propia.

## Configuración

Requiere Node.js 20.12 o superior. Copie `.env.example` a `.env` y configure:

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto HTTP del servicio (por defecto `3002`). |
| `GESTION_URL` | URL base del servicio de gestión. Use HTTP en `localhost` y HTTPS en producción. |
| `GESTION_TIMEOUT_MS` | Tiempo máximo de espera de gestión en milisegundos (por defecto `70000`, para permitir el arranque en frío de Render). |
| `JWT_SECRET` | Secreto compartido para verificar los JWT. |
| `CORS_ORIGIN` | Lista de orígenes permitidos separados por coma; `*` habilita todos. |

El servicio reenvía sin cambios el encabezado `Authorization` a `GET {GESTION_URL}/api/usuarios/reporte`, que responde personas activas con teléfonos y perfiles completos. En producción, la conexión debe usar HTTPS. Una configuración de gestión ausente o inválida, errores de conexión o timeout responden `503`; respuestas inválidas o rechazos del token por gestión responden `502` con detalles para diagnosticar la configuración.

## Ejecución

```sh
npm install
npm start
```

`npm run dev` inicia el servicio con reinicio al detectar cambios.

## Endpoints

- `GET /api/reportes/personas`: genera y descarga un PDF.
- `GET /api/reportes/usuarios/pdf`: alias compatible para descargar el mismo PDF.
- `GET /api/reportes/usuarios`: devuelve las personas consultadas en JSON.

Todos requieren `Authorization: Bearer <JWT>`. Las respuestas de error usan `{ "error": "...", "detalles": [] }`; las rutas inexistentes responden `404` y los JWT faltantes, inválidos o expirados responden `401`.

El PDF incluye título, fecha y hora, correo del solicitante, total de personas activas, datos de las personas (nacimiento, edad, ciudad e identificación/contacto disponible), teléfonos con número/tipo/estado, perfiles con red/perfil, y numeración `Página X de Y`. Si no existen personas, indica `Sin registros`. El archivo se entrega como `application/pdf` y `reporte_personas_AAAA-MM-DD.pdf`.

CORS se configura mediante `CORS_ORIGIN`. El PDF se genera con `pdfkit`, instalado desde `dependencies` con `npm install`.
