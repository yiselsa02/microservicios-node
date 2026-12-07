export const obtenerUsuariosGestion = async (autorizacion) => {
    const URL = process.env.GESTION_URL;

    if (!URL) {
        throw new Error('No se encontró GESTION_URL.');
    }

    const respuesta = await fetch(`${URL}/api/usuarios`, {
        method: 'GET',
        headers: {
            Authorization: autorizacion
        }
    });

    if (!respuesta.ok) {
        const error = new Error(
            `El servicio de gestión respondió con estado ${respuesta.status}.`
        );

        error.status = respuesta.status;
        throw error;
    }

    return await respuesta.json();
};
