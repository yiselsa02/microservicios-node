
import express from 'express';
import cors from 'cors';

import usuarioRoutes from './routes/usuario.routes.js';
import telefonoRoutes from './routes/telefono.routes.js';
import redSocialRoutes from './routes/redSocial.routes.js';
import perfilSocialRoutes from './routes/perfilSocial.routes.js';

import { verificarToken } from './middleware/auth.middleware.js';
import { manejarErrores } from './middleware/error.middleware.js';

const app = express();

app.disable('x-powered-by');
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

// Ruta pública para comprobar el servicio
app.get('/', (req, res) => {
    res.status(200).json({
        mensaje: 'Microservicio de gestión funcionando correctamente.'
    });
});

// Rutas protegidas mediante JWT
app.use('/api/usuarios', verificarToken, usuarioRoutes);
app.use('/api/telefonos', verificarToken, telefonoRoutes);
app.use('/api/redes-sociales', verificarToken, redSocialRoutes);
app.use('/api/perfiles-sociales', verificarToken, perfilSocialRoutes);

app.use((req, res) => {
    res.status(404).json({
        error: 'Ruta no encontrada.',
        detalles: []
    });
});

// Middleware centralizado de errores
app.use(manejarErrores);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en el puerto ${PORT}`);
});
