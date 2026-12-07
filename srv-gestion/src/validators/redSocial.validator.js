
export function validarRedSocial(datos) {
    const errores = [];

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return ['El cuerpo de la solicitud debe ser un objeto JSON.'];
    }

    const { nombre } = datos;

    if (
        typeof nombre !== 'string' ||
        nombre.trim().length < 2 ||
        nombre.trim().length > 50
    ) {
        errores.push('El nombre debe tener entre 2 y 50 caracteres.');
    }

    return errores;
}
