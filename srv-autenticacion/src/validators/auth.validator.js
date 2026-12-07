export function validarRegistro(datos) {
    const errores = [];

    const nombre = datos.nombre?.trim();
    const correo = datos.correo?.trim();
    const contrasena = datos.contrasena;

    if (!nombre || nombre.length < 2 || nombre.length > 100) {
        errores.push('El nombre debe tener entre 2 y 100 caracteres.');
    }

    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        errores.push('El correo electrónico no es válido.');
    }

    if (typeof contrasena !== 'string' || contrasena.length < 8) {
        errores.push('La contraseña debe tener mínimo 8 caracteres.');
    }

    return errores;
}

export function validarLogin(datos) {
    const errores = [];

    if (typeof datos.correo !== 'string' || !datos.correo.trim()) {
        errores.push('El correo es obligatorio.');
    }

    if (typeof datos.contrasena !== 'string' || !datos.contrasena) {
        errores.push('La contraseña es obligatoria.');
    }

    return errores;
}
