import { Router } from 'express';
import { listarUsuarios } from '../controllers/usuario.controller.js';

const router = Router();

// GET /api/usuarios
router.get('/', listarUsuarios);

export default router;