export function manejarErrores(error, req, res, next) {
    console.error('Error no controlado:', error.message);

    const status = error.status || 500;
    const mensaje = status === 500
        ? 'Error interno del servidor.'
        : error.message;

    res.status(status).json({
        error: mensaje,
        detalles: Array.isArray(error.detalles) ? error.detalles : []
    });
}
