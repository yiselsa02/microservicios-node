
export function validarTelefono(datos) {
    const errores = [];

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return ['El cuerpo de la solicitud debe ser un objeto JSON.'];
    }

    const { numero, tipo } = datos;

    // Validar número
    if (typeof numero !== 'string' || !/^\+?\d{7,15}$/.test(numero.trim())) {
        errores.push('El número debe contener entre 7 y 15 dígitos y puede comenzar con +.');
    }

    // Validar tipo
    const tiposPermitidos = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

    if (!tiposPermitidos.includes(tipo)) {
        errores.push('El tipo debe ser Celular, Fijo, Trabajo u Otro.');
    }

    return errores;
}

