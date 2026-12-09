const crearError = (mensaje, status, detalles) => {
    const error = new Error(mensaje);
    error.status = status;
    error.detalles = detalles;
    return error;
};

const obtenerTimeout = () => {
    const timeout = Number(process.env.GESTION_TIMEOUT_MS || 70000);
    if (!Number.isFinite(timeout) || timeout <= 0) {
        throw crearError(
            'Configuración de tiempo de espera inválida.',
            500,
            'GESTION_TIMEOUT_MS debe ser un número mayor que cero.'
        );
    }

    return timeout;
};

export const gestionHttpAdapter = {
    async obtenerPersonas(autorizacion) {
        const baseUrl = process.env.GESTION_URL;
        if (!baseUrl) {
            throw crearError(
                'No se encontró GESTION_URL.',
                500,
                'Configure la URL HTTPS del microservicio de gestión.'
            );
        }

        let url;
        try {
            url = new URL('/api/usuarios/reporte', baseUrl);
        } catch {
            throw crearError(
                'GESTION_URL no es válida.',
                500,
                'Configure una URL HTTPS absoluta para el servicio de gestión.'
            );
        }

        const esLocal = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
        if (url.protocol !== 'https:' && !(esLocal && process.env.NODE_ENV !== 'production')) {
            throw crearError(
                'La conexión con gestión debe usar HTTPS.',
                500,
                'GESTION_URL debe comenzar con https://.'
            );
        }

        const timeout = obtenerTimeout();
        const controller = new AbortController();
        const temporizador = setTimeout(() => controller.abort(), timeout);

        try {
            const respuesta = await fetch(url, {
                method: 'GET',
                headers: { Authorization: autorizacion },
                signal: controller.signal
            });

            if (!respuesta.ok) {
                const status = respuesta.status >= 500 ? 503 : 502;
                throw crearError(
                    'No fue posible obtener personas desde gestión.',
                    status,
                    `El servicio de gestión respondió con estado ${respuesta.status}.`
                );
            }

            let datos;
            try {
                datos = await respuesta.json();
            } catch {
                throw crearError(
                    'La respuesta de gestión no es válida.',
                    502,
                    'El servicio de gestión no devolvió JSON válido.'
                );
            }

            const personas = Array.isArray(datos)
                ? datos
                : datos?.personas ?? datos?.usuarios ?? datos?.data;

            if (!Array.isArray(personas)) {
                throw crearError(
                    'La respuesta de gestión no es válida.',
                    502,
                    'Se esperaba una lista de personas en la respuesta.'
                );
            }

            return personas;
        } catch (error) {
            if (error.name === 'AbortError') {
                throw crearError(
                    'El servicio de gestión no respondió a tiempo.',
                    503,
                    `La solicitud superó el límite de ${timeout} ms.`
                );
            }

            if (error.status) {
                throw error;
            }

            throw crearError(
                'No fue posible conectarse con gestión.',
                503,
                'Verifique que GESTION_URL sea accesible y que gestión esté activo.'
            );
        } finally {
            clearTimeout(temporizador);
        }
    }
};

export const obtenerUsuariosGestion = (autorizacion) =>
    gestionHttpAdapter.obtenerPersonas(autorizacion);
