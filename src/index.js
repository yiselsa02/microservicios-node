import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import reportesRoutes from './routes/reportes.routes.js';

const rutaEnv = [
    resolve(process.cwd(), '.env'),
    resolve(process.cwd(), 'srv-reportes', '.env')
].find(existsSync);

if (rutaEnv && typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(rutaEnv);
}

if (!process.env.JWT_SECRET) {
    throw new Error('No se encontró JWT_SECRET en la configuración.');
}

const app = express();

const origenesPermitidos = (process.env.CORS_ORIGIN || '*')
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean);

app.use(cors({
    origin: origenesPermitidos.includes('*')
        ? '*'
        : (origen, callback) => callback(null, !origen || origenesPermitidos.includes(origen))
}));
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de reportes funcionando correctamente.'
    });
});

app.use('/api/reportes', reportesRoutes);

app.use((req, res, next) => {
    const error = new Error('Ruta no encontrada.');
    error.status = 404;
    error.detalles = `No existe ${req.method} ${req.originalUrl}.`;
    next(error);
});

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) {
        console.error('Error:', error.message);
    }

    res.status(status).json({
        error: status === 500 ? 'Error interno del servidor.' : error.message,
        detalles: Array.isArray(error.detalles) ? error.detalles : []
    });
});

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
    console.log(`Microservicio de reportes ejecutándose en el puerto ${PORT}`);
});
