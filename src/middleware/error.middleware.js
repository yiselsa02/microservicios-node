
export function manejarErrores(error, req, res, next) {
    console.error('Error:', error.message);

    // Error de validación de PostgreSQL
    if (error.code === '23514') {
        return res.status(400).json({
            error: 'Los datos no cumplen las restricciones.',
            detalles: []
        });
    }

    // Registro duplicado
    if (error.code === '23505') {
        return res.status(409).json({
            error: 'El registro ya existe.',
            detalles: []
        });
    }

    // Error de clave foránea
    if (error.code === '23503') {
        return res.status(409).json({
            error: 'No se puede realizar la operación porque existen registros relacionados.',
            detalles: []
        });
    }

    // Error interno del servidor
    res.status(500).json({
        error: 'Error interno del servidor.',
        detalles: []
    });
}
