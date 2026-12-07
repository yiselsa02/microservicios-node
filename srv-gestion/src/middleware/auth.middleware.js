
import jwt from 'jsonwebtoken';

export function verificarToken(req, res, next) {
    const encabezado = req.headers.authorization;

    if (!encabezado || !encabezado.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'No se proporcionó un token de autenticación.'
        });
    }

    const token = encabezado.split(' ')[1];

    try {
        const JWT_SECRET = process.env.JWT_SECRET;

        if (!JWT_SECRET) {
            throw new Error('JWT_SECRET no está configurada.');
        }

        const datosToken = jwt.verify(token, JWT_SECRET);

        req.usuarioAutenticado = datosToken;

        next();
    } catch (error) {
        return res.status(401).json({
            error: 'El token es inválido o ha expirado.'
        });
    }
}
