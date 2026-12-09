import { Router } from 'express';

import {
    registrar,
    iniciarSesion,
    confirmarCorreo,
    confirmarCodigo,
    reenviarVerificacion,
    iniciarGoogle,
    callbackGoogle,
    iniciarFacebook,
    callbackFacebook,
    resultadoOAuth,
    intercambiarCodigoOAuth,
    obtenerPerfil
} from '../controllers/auth.controller.js';

import { verificarToken } from '../middleware/auth.middleware.js';

const router = Router();

// Autenticación local
router.post('/registro', registrar);
router.post('/login', iniciarSesion);
router.get('/verificar-correo', confirmarCorreo);
router.post('/verificar-codigo', confirmarCodigo);
router.post('/reenviar-verificacion', reenviarVerificacion);

// Autenticación con Google
router.get('/google', iniciarGoogle);
router.get('/google/callback', callbackGoogle);

// Autenticación con Facebook
router.get('/facebook', iniciarFacebook);
router.get('/facebook/callback', callbackFacebook);

// Intercambio del código temporal por JWT
router.get('/oauth/resultado', resultadoOAuth);
router.post('/oauth/token', intercambiarCodigoOAuth);

// Perfil protegido
router.get('/perfil', verificarToken, obtenerPerfil);

export default router;