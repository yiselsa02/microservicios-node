import jwt from 'jsonwebtoken';
import { buscarPorId } from '../repositories/usuario.repository.js';

export async function verificarToken(req, res, next) {
    const encabezado = req.headers.authorization;

    if (!encabezado || !encabezado.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'No se proporcionó un token de autenticación.',
            detalles: []
        });
    }

    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET no está configurada.');
        }
        req.usuario = jwt.verify(
            encabezado.split(' ')[1],
            process.env.JWT_SECRET
        );

        const usuario = await buscarPorId(req.usuario.id);
        if (!usuario) {
            return res.status(401).json({
                error: 'La cuenta no existe o está desactivada.',
                detalles: []
            });
        }

        req.usuario = usuario;
        return next();

    } catch (error) {
        if (!['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'].includes(error.name) &&
            error.message !== 'JWT_SECRET no está configurada.') {
            return next(error);
        }
        return res.status(401).json({
            error: 'El token es inválido o ha expirado.',
            detalles: []
        });
    }
}
