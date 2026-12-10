
import { Router } from 'express';

import {
    listarRedesSociales,
    consultarRedSocial,
    registrarRedSocial,
    modificarRedSocial,
    borrarRedSocial
} from '../controllers/redSocial.controller.js';
import { verificarAdministrador } from '../middleware/admin.middleware.js';

const router = Router();

router.get('/', listarRedesSociales);
router.get('/:id', consultarRedSocial);
router.post('/', verificarAdministrador, registrarRedSocial);
router.put('/:id', verificarAdministrador, modificarRedSocial);
router.delete('/:id', verificarAdministrador, borrarRedSocial);

export default router;
