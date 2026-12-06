import express from 'express';
import usuarioRoutes from './routes/usuario.routes.js';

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

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en el puerto ${PORT}`);
});