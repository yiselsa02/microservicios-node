# Microservicio de reportes

Servicio desarrollado con Node.js y Express.

## Funcionalidades

- Consulta usuarios desde srv-gestion.
- Validación de JWT compartido.
- Generación de reportes en PDF.

## Puerto

3002

## Endpoints

- GET /api/reportes/usuarios
- GET /api/reportes/usuarios/pdf

Ambos endpoints requieren Bearer Token.

## Variables de entorno

PORT=3002
GESTION_URL=http://localhost:3000
JWT_SECRET=clave_compartida

## Ejecución

npm install
npm start
