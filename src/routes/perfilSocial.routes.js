
import { Router } from 'express';

import {
    listarPerfilesSociales,
    listarPerfilesPorUsuario,
    registrarPerfilSocial,
    modificarPerfilSocial,
    borrarPerfilSocial
} from '../controllers/perfilSocial.controller.js';
import { verificarAdministrador } from '../middleware/admin.middleware.js';

const router = Router();

router.get('/', listarPerfilesSociales);
router.get('/usuario/:usuarioId', listarPerfilesPorUsuario);
router.post('/', verificarAdministrador, registrarPerfilSocial);
router.put('/:redSocialId/:usuarioId', verificarAdministrador, modificarPerfilSocial);
router.delete('/:redSocialId/:usuarioId', verificarAdministrador, borrarPerfilSocial);

export default router;
