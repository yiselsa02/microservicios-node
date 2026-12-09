import jwt from 'jsonwebtoken';

export const verificarToken = (req, res, next) => {
    const autorizacion = req.headers.authorization;

    if (!autorizacion || !autorizacion.startsWith('Bearer ')) {
        const error = new Error('No se proporcionó un token de autenticación.');
        error.status = 401;
        error.detalles = [];
        return next(error);
    }

    const token = autorizacion.split(' ')[1];

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        const error = new Error('Token inválido o expirado.');
        error.status = 401;
        error.detalles = [];
        next(error);
    }
};
