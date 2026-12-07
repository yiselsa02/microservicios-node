import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';

const app = express();

app.use(cors());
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
        error: 'Ruta no encontrada.'
    });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Microservicio de autenticación ejecutándose en el puerto ${PORT}`);
});
