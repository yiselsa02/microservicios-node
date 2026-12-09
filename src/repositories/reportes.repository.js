import { gestionHttpAdapter } from '../services/gestion.service.js';

export const reportesRepository = {
    obtenerPersonas(autorizacion) {
        return gestionHttpAdapter.obtenerPersonas(autorizacion);
    }
};
