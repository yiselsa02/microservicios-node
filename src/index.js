
import express from 'express';

import usuarioRoutes from './routes/usuario.routes.js';
import telefonoRoutes from './routes/telefono.routes.js';

import { manejarErrores } from './middleware/error.middleware.js';

const app = express();

app.use(express.json());

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de gestión funcionando correctamente'
    });
});

// Rutas de usuarios
app.use('/api/usuarios', usuarioRoutes);

// Rutas de teléfonos
app.use('/api/telefonos', telefonoRoutes);

// Middleware centralizado de errores
app.use(manejarErrores);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en el puerto ${PORT}`);
});
