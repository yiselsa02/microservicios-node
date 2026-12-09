
import jwt from 'jsonwebtoken';

export function verificarToken(req, res, next) {
    const encabezado = req.headers.authorization;

    const coincidencia = /^Bearer\s+(\S+)$/i.exec(encabezado || '');
    if (!coincidencia) {
        return res.status(401).json({
            error: 'No se proporcionó un token de autenticación.',
            detalles: []
        });
    }

    if (!process.env.JWT_SECRET) {
        return next(new Error('La configuración de autenticación no está disponible.'));
    }

    try {
        req.usuarioAutenticado = jwt.verify(coincidencia[1], process.env.JWT_SECRET);
        return next();
    } catch {
        return res.status(401).json({
            error: 'El token es inválido o ha expirado.',
            detalles: []
        });
    }
}
