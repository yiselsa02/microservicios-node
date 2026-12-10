
import { Router } from 'express';

import {
    listarTelefonos,
    listarTelefonosUsuario,
    registrarTelefono,
    modificarTelefono,
    borrarTelefono
} from '../controllers/telefono.controller.js';
import { verificarAdministrador } from '../middleware/admin.middleware.js';

const router = Router();

// GET /api/telefonos
router.get('/', listarTelefonos);

// GET /api/telefonos/usuario/:usuarioId
router.get('/usuario/:usuarioId', listarTelefonosUsuario);

// POST /api/telefonos
router.post('/', verificarAdministrador, registrarTelefono);

// PUT /api/telefonos/:id
router.put('/:id', verificarAdministrador, modificarTelefono);

// DELETE /api/telefonos/:id
router.delete('/:id', verificarAdministrador, borrarTelefono);

export default router;
