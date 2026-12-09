
const manejadores = [
    {
        coincide: (error) => error.code === '23514',
        estado: 400,
        mensaje: 'Los datos no cumplen las restricciones.'
    },
    {
        coincide: (error) => error.code === '23505',
        estado: 409,
        mensaje: 'El registro ya existe.'
    },
    {
        coincide: (error) => error.code === '23503',
        estado: 409,
        mensaje: 'No se puede realizar la operación porque existen registros relacionados.'
    },
    {
        coincide: (error) => error.type === 'entity.parse.failed',
        estado: 400,
        mensaje: 'El cuerpo de la solicitud no contiene JSON válido.'
    },
    {
        coincide: (error) => error.type === 'entity.too.large',
        estado: 413,
        mensaje: 'El cuerpo de la solicitud es demasiado grande.'
    }
];

export function manejarErrores(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    const manejador = manejadores.find((elemento) => elemento.coincide(error));
    const estado = manejador?.estado || 500;
    const mensaje = manejador?.mensaje || 'Error interno del servidor.';

    if (estado === 500) {
        console.error('Error interno procesando solicitud:', error.name || 'Error');
    }

    return res.status(estado).json({
        error: mensaje,
        detalles: []
    });
}
