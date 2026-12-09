
import * as redSocialRepository from '../repositories/redSocial.repository.js';
import { validarRedSocial } from '../validators/redSocial.validator.js';
import { esIdPositivo } from '../utils/validation.js';

export async function listarRedesSociales(req, res, next) {
    try {
        const redes = await redSocialRepository.obtenerTodas();
        res.status(200).json(redes);
    } catch (error) {
        next(error);
    }
}

export async function consultarRedSocial(req, res, next) {
    try {
        const { id } = req.params;

        if (!esIdPositivo(id)) {
            return res.status(400).json({
                error: 'El ID debe ser un número entero positivo.',
                detalles: []
            });
        }

        const red = await redSocialRepository.obtenerPorId(id);

        if (!red) {
            return res.status(404).json({
                error: 'Red social no encontrada.',
                detalles: []
            });
        }

        res.status(200).json(red);
    } catch (error) {
        next(error);
    }
}

export async function registrarRedSocial(req, res, next) {
    try {
        const errores = validarRedSocial(req.body);

        if (errores.length > 0) {
            return res.status(400).json({
                error: 'Datos inválidos.',
                detalles: errores
            });
        }

        const red = await redSocialRepository.crearRedSocial(req.body);

        res.status(201).json({
            mensaje: 'Red social registrada correctamente.',
            datos: red
        });
    } catch (error) {
        next(error);
    }
}

export async function modificarRedSocial(req, res, next) {
    try {
        const { id } = req.params;

        if (!esIdPositivo(id)) {
            return res.status(400).json({
                error: 'El ID debe ser un número entero positivo.',
                detalles: []
            });
        }

        const errores = validarRedSocial(req.body);

        if (errores.length > 0) {
            return res.status(400).json({
                error: 'Datos inválidos.',
                detalles: errores
            });
        }

        const red = await redSocialRepository.actualizarRedSocial(id, req.body);

        if (!red) {
            return res.status(404).json({
                error: 'Red social no encontrada.',
                detalles: []
            });
        }

        res.status(200).json({
            mensaje: 'Red social actualizada correctamente.',
            datos: red
        });
    } catch (error) {
        next(error);
    }
}

export async function borrarRedSocial(req, res, next) {
    try {
        const { id } = req.params;

        if (!esIdPositivo(id)) {
            return res.status(400).json({
                error: 'El ID debe ser un número entero positivo.',
                detalles: []
            });
        }

        const red = await redSocialRepository.eliminarRedSocial(id);

        if (!red) {
            return res.status(404).json({
                error: 'Red social no encontrada.',
                detalles: []
            });
        }

        res.status(200).json({
            mensaje: 'Red social eliminada correctamente.'
        });
    } catch (error) {
        next(error);
    }
}
