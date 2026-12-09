
import { Router } from 'express';

import {
    listarPerfilesSociales,
    listarPerfilesPorUsuario,
    registrarPerfilSocial,
    modificarPerfilSocial,
    borrarPerfilSocial
} from '../controllers/perfilSocial.controller.js';

const router = Router();

router.get('/', listarPerfilesSociales);
router.get('/usuario/:usuarioId', listarPerfilesPorUsuario);
router.post('/', registrarPerfilSocial);
router.put('/:redSocialId/:usuarioId', modificarPerfilSocial);
router.delete('/:redSocialId/:usuarioId', borrarPerfilSocial);

export default router;
