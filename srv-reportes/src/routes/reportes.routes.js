import { Router } from 'express';
import { verificarToken } from '../middleware/auth.middleware.js';

import {
    consultarUsuarios,
    descargarReporteUsuarios
} from '../controllers/reportes.controller.js';

const router = Router();

router.use(verificarToken);

router.get('/usuarios', consultarUsuarios);
router.get('/usuarios/pdf', descargarReporteUsuarios);

export default router;
