import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';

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
    res.status(200).json({
        mensaje: 'Microservicio de autenticación funcionando correctamente.',
        servicio: 'srv-autenticacion'
    });
});

app.use('/api/auth', authRoutes);

app.use((req, res) => {
    res.status(404).json({
        error: 'Ruta no encontrada.',
        detalles: []
    });
});

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);

    const status = Number.isInteger(error.status) &&
        error.status >= 400 && error.status < 600
        ? error.status
        : 500;
    const mensaje = status === 400
        ? 'La solicitud no tiene un formato válido.'
        : status >= 500
            ? 'Error interno del servidor.'
            : error.message || 'No se pudo completar la solicitud.';

    if (status >= 500) console.error('Error no controlado:', error.message);
    return res.status(status).json({
        error: mensaje,
        detalles: []
    });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Microservicio de autenticación ejecutándose en el puerto ${PORT}`);
});
