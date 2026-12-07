import { Router } from 'express';

import {
    registrar,
    iniciarSesion,
    confirmarCorreo,
    loginGoogle,
    loginFacebook,
    obtenerPerfil
} from '../controllers/auth.controller.js';

import { verificarToken } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/registro', registrar);
router.post('/login', iniciarSesion);
router.get('/verificar-correo', confirmarCorreo);
router.post('/google', loginGoogle);
router.post('/facebook', loginFacebook);
router.get('/perfil', verificarToken, obtenerPerfil);

export default router;
