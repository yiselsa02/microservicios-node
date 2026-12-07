
import { Router } from 'express';

import {
    listarRedesSociales,
    consultarRedSocial,
    registrarRedSocial,
    modificarRedSocial,
    borrarRedSocial
} from '../controllers/redSocial.controller.js';

const router = Router();

router.get('/', listarRedesSociales);
router.get('/:id', consultarRedSocial);
router.post('/', registrarRedSocial);
router.put('/:id', modificarRedSocial);
router.delete('/:id', borrarRedSocial);

export default router;
