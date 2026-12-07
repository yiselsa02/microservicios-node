import jwt from 'jsonwebtoken';

export const verificarToken = (req, res, next) => {
    const autorizacion = req.headers.authorization;

    if (!autorizacion || !autorizacion.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'No se proporcionó un token de autenticación.'
        });
    }

    const token = autorizacion.split(' ')[1];

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({
            error: 'Token inválido o expirado.'
        });
    }
};
