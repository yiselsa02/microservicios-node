
export function validarUsuario(datos) {
    const errores = [];

    const {
        nombres,
        apellidos,
        fecha_nacimiento,
        ciudad
    } = datos;

    // Validar nombres
    if (
        typeof nombres !== 'string' ||
        nombres.trim() === ''
    ) {
        errores.push('Los nombres son obligatorios.');
    }

    // Validar apellidos
    if (
        typeof apellidos !== 'string' ||
        apellidos.trim() === ''
    ) {
        errores.push('Los apellidos son obligatorios.');
    }

    // Validar ciudad
    if (
        typeof ciudad !== 'string' ||
        ciudad.trim() === ''
    ) {
        errores.push('La ciudad es obligatoria.');
    }

    // Validar fecha de nacimiento
    if (
        typeof fecha_nacimiento !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha_nacimiento)
    ) {
        errores.push('La fecha debe tener el formato AAAA-MM-DD.');
    } else {
        const fecha = new Date(`${fecha_nacimiento}T00:00:00Z`);
        const hoy = new Date();

        const fechaValida =
            !Number.isNaN(fecha.getTime()) &&
            fecha.toISOString().slice(0, 10) === fecha_nacimiento;

        if (!fechaValida) {
            errores.push('La fecha de nacimiento no es válida.');
        } else if (fecha > new Date(Date.UTC(
            hoy.getUTCFullYear(),
            hoy.getUTCMonth(),
            hoy.getUTCDate()
        ))) {
            errores.push('La fecha de nacimiento no puede ser futura.');
        }
    }

    return errores;
}
