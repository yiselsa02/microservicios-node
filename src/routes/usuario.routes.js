
import { Router } from 'express';

import {
    listarUsuarios,
    listarUsuariosParaReporte,
    consultarUsuario,
    registrarUsuario,
    modificarUsuario,
    borrarUsuario
} from '../controllers/usuario.controller.js';

const router = Router();

// GET /api/usuarios
router.get('/', listarUsuarios);
router.get('/reporte', listarUsuariosParaReporte);

// GET /api/usuarios/:id
router.get('/:id', consultarUsuario);

// POST /api/usuarios
router.post('/', registrarUsuario);

// PUT /api/usuarios/:id
router.put('/:id', modificarUsuario);

// DELETE /api/usuarios/:id
router.delete('/:id', borrarUsuario);

export default router;
