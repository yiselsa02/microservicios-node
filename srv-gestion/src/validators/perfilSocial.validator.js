
import { esIdPositivo } from '../utils/validation.js';

export function validarPerfilSocial(datos) {
    const errores = [];

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return ['El cuerpo de la solicitud debe ser un objeto JSON.'];
    }

    const { usuario_id, red_social_id, url_perfil } = datos;

    if (!esIdPositivo(usuario_id)) {
        errores.push('El ID del usuario debe ser un número entero positivo.');
    }

    if (!esIdPositivo(red_social_id)) {
        errores.push('El ID de la red social debe ser un número entero positivo.');
    }

    if (typeof url_perfil !== 'string') {
        errores.push('La URL del perfil es obligatoria.');
    } else {
        try {
            const url = new URL(url_perfil.trim());

            if (
                !['http:', 'https:'].includes(url.protocol) ||
                !url.hostname ||
                url.username ||
                url.password
            ) {
                errores.push('La URL debe utilizar HTTP o HTTPS.');
            }
        } catch {
            errores.push('La URL del perfil no es válida.');
        }
    }

    return errores;
}
