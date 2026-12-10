export function verificarAdministrador(req, res, next) {
    const correoAdministrador = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const correoUsuario = req.usuarioAutenticado?.correo?.trim().toLowerCase();

    if (!correoAdministrador) {
        return res.status(503).json({
            error: 'La administración no está configurada.',
            detalles: ['Configure ADMIN_EMAIL en las variables del servicio.']
        });
    }

    if (!correoUsuario || correoUsuario !== correoAdministrador) {
        return res.status(403).json({
            error: 'No tienes permisos para realizar esta operación.',
            detalles: []
        });
    }

    return next();
}
