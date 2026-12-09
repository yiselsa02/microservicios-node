
import { Router } from 'express';

import {
    listarTelefonos,
    listarTelefonosUsuario,
    registrarTelefono,
    modificarTelefono,
    borrarTelefono
} from '../controllers/telefono.controller.js';

const router = Router();

// GET /api/telefonos
router.get('/', listarTelefonos);

// GET /api/telefonos/usuario/:usuarioId
router.get('/usuario/:usuarioId', listarTelefonosUsuario);

// POST /api/telefonos
router.post('/', registrarTelefono);

// PUT /api/telefonos/:id
router.put('/:id', modificarTelefono);

// DELETE /api/telefonos/:id
router.delete('/:id', borrarTelefono);

export default router;
