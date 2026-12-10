
import { Router } from 'express';

import {
    listarUsuarios,
    listarUsuariosParaReporte,
    consultarPersonaPorCuenta,
    consultarUsuario,
    registrarUsuario,
    modificarUsuario,
    borrarUsuario
} from '../controllers/usuario.controller.js';
import { verificarAdministrador } from '../middleware/admin.middleware.js';

const router = Router();

// GET /api/usuarios
router.get('/', listarUsuarios);
router.get('/reporte', listarUsuariosParaReporte);
router.get('/por-cuenta/:authUsuarioId', consultarPersonaPorCuenta);

// GET /api/usuarios/:id
router.get('/:id', consultarUsuario);

// POST /api/usuarios
router.post('/', verificarAdministrador, registrarUsuario);

// PUT /api/usuarios/:id
router.put('/:id', verificarAdministrador, modificarUsuario);

// DELETE /api/usuarios/:id
router.delete('/:id', verificarAdministrador, borrarUsuario);

export default router;
