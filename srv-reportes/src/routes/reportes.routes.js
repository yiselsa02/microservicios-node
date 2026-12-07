import { Router } from 'express';
import { verificarToken } from '../middleware/auth.middleware.js';
import { conManejoDeErrores } from '../middleware/async.middleware.js';
import {
    consultarUsuarios,
    descargarReportePersonas,
    descargarReporteUsuarios
} from '../controllers/reportes.controller.js';

const router = Router();

router.use(verificarToken);

router.get('/personas', conManejoDeErrores(descargarReportePersonas));
router.get('/usuarios', conManejoDeErrores(consultarUsuarios));
router.get('/usuarios/pdf', conManejoDeErrores(descargarReporteUsuarios));

export default router;
