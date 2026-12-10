
export function validarUsuario(datos) {
    const errores = [];

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return ['El cuerpo de la solicitud debe ser un objeto JSON.'];
    }

    const {
        nombres,
        apellidos,
        fecha_nacimiento,
        ciudad,
        auth_usuario_id
    } = datos;

    if (
        auth_usuario_id !== undefined &&
        auth_usuario_id !== null &&
        !/^[1-9]\d*$/.test(String(auth_usuario_id))
    ) {
        errores.push('El ID de cuenta debe ser un entero positivo.');
    }

    // Validar nombres
    if (
        typeof nombres !== 'string' ||
        nombres.trim() === '' ||
        nombres.trim().length > 100
    ) {
        errores.push('Los nombres son obligatorios y deben tener hasta 100 caracteres.');
    }

    // Validar apellidos
    if (
        typeof apellidos !== 'string' ||
        apellidos.trim() === '' ||
        apellidos.trim().length > 100
    ) {
        errores.push('Los apellidos son obligatorios y deben tener hasta 100 caracteres.');
    }

    // Validar ciudad
    if (
        typeof ciudad !== 'string' ||
        ciudad.trim() === '' ||
        ciudad.trim().length > 100
    ) {
        errores.push('La ciudad es obligatoria y debe tener hasta 100 caracteres.');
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

export function validarVinculo(datos) {
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return ['El cuerpo de la solicitud debe ser un objeto JSON.'];
    }

    if (!Object.prototype.hasOwnProperty.call(datos, 'auth_usuario_id')) {
        return ['Debe indicar el ID de cuenta o null para desvincular.'];
    }

    const { auth_usuario_id } = datos;
    if (
        auth_usuario_id !== null &&
        !/^[1-9]\d*$/.test(String(auth_usuario_id))
    ) {
        return ['El ID de cuenta debe ser un entero positivo o null.'];
    }

    return [];
}
