import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const rutaEnv = resolve(process.cwd(), '.env');

if (existsSync(rutaEnv)) {
    process.loadEnvFile(rutaEnv);
}

if (!process.env.JWT_SECRET) {
    throw new Error('No se encontró JWT_SECRET en .env');
}

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de reportes funcionando correctamente.'
    });
});

import reportesRoutes from './routes/reportes.routes.js';

app.use('/api/reportes', reportesRoutes);

app.use((req, res) => {
    res.status(404).json({
        error: 'Ruta no encontrada.'
    });
});

app.use((error, req, res, next) => {
    console.error('Error:', error.message);

    res.status(error.status || 500).json({
        error: error.message || 'Error interno del servidor.'
    });
});

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
    console.log(`Microservicio de reportes ejecutándose en el puerto ${PORT}`);
});
