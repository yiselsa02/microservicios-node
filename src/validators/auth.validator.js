const validarNombre = (datos) => {
    if (typeof datos.nombre !== 'string' || datos.nombre.trim().length < 2 ||
        datos.nombre.trim().length > 100) {
        return 'El nombre debe tener entre 2 y 100 caracteres.';
    }
    return null;
};

const validarCorreo = (datos) => {
    if (typeof datos.correo !== 'string' ||
        datos.correo.trim().length > 320 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) {
        return 'El correo electrónico no es válido.';
    }
    return null;
};

const validarContrasenaFuerte = (datos) => {
    const contrasena = datos.password ?? datos.contrasena;
    if (typeof contrasena !== 'string' || contrasena.length < 12 ||
        Buffer.byteLength(contrasena, 'utf8') > 72 ||
        !/[a-z]/.test(contrasena) || !/[A-Z]/.test(contrasena) ||
        !/\d/.test(contrasena) || !/[^A-Za-z0-9]/.test(contrasena)) {
        return 'La contraseña debe tener entre 12 y 72 bytes e incluir mayúscula, minúscula, número y símbolo.';
    }
    return null;
};

const validarCampoLogin = (datos) => {
    const contrasena = datos.password ?? datos.contrasena;
    const errores = [];
    if (typeof datos.correo !== 'string' || !datos.correo.trim()) {
        errores.push('El correo es obligatorio.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) {
        errores.push('El correo electrónico no es válido.');
    }
    if (typeof contrasena !== 'string' || !contrasena) {
        errores.push('La contraseña es obligatoria.');
    }
    return errores;
};

function ejecutarCadena(datos, validaciones) {
    return validaciones
        .map((validar) => validar(datos))
        .flatMap((resultado) => Array.isArray(resultado) ? resultado : [resultado])
        .filter(Boolean);
}

// Chain of Responsibility: cada validador aporta sus errores sin detener la cadena.
export function validarRegistro(datos = {}) {
    return ejecutarCadena(datos, [
        validarNombre,
        validarCorreo,
        validarContrasenaFuerte
    ]);
}

export function validarLogin(datos = {}) {
    return ejecutarCadena(datos, [validarCampoLogin]);
}

export function validarCodigoVerificacion(datos = {}) {
    const errores = [];
    if (typeof datos.correo !== 'string' ||
        datos.correo.trim().length > 320 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) {
        errores.push('El correo electrónico no es válido.');
    }
    if (typeof datos.codigo !== 'string' || !/^\d{8}$/.test(datos.codigo)) {
        errores.push('El código debe contener exactamente 8 dígitos.');
    }
    return errores;
}
