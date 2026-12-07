import jwt from 'jsonwebtoken';

export function verificarToken(req, res, next) {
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

        next();

    } catch (error) {
        return res.status(401).json({
            error: 'El token es inválido o ha expirado.',
            detalles: []
        });
    }
}
