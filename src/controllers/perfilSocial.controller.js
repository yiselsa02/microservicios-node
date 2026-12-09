import * as perfilSocialRepository from '../repositories/perfilSocial.repository.js';
import { validarPerfilSocial } from '../validators/perfilSocial.validator.js';
import { esIdPositivo } from '../utils/validation.js';

export async function listarPerfilesSociales(req, res, next) {
    try {
        const perfiles = await perfilSocialRepository.obtenerTodos();
        res.status(200).json(perfiles);
    } catch (error) {
        next(error);
    }
}

export async function listarPerfilesPorUsuario(req, res, next) {
    try {
        const { usuarioId } = req.params;

        if (!esIdPositivo(usuarioId)) {
            return res.status(400).json({
                error: 'El ID del usuario debe ser un número entero positivo.',
                detalles: []
            });
        }

        const perfiles = await perfilSocialRepository.obtenerPorUsuario(usuarioId);
        res.status(200).json(perfiles);
    } catch (error) {
        next(error);
    }
}

export async function registrarPerfilSocial(req, res, next) {
    try {
        const errores = validarPerfilSocial(req.body);

        if (errores.length > 0) {
            return res.status(400).json({
                error: 'Datos inválidos.',
                detalles: errores
            });
        }

        const perfil = await perfilSocialRepository.crearPerfil(req.body);

        if (perfil.error === 'usuario') {
            return res.status(404).json({
                error: 'El usuario no existe o está inactivo.',
                detalles: []
            });
        }

        if (perfil.error === 'red') {
            return res.status(404).json({
                error: 'La red social no existe.',
                detalles: []
            });
        }

        res.status(201).json({
            mensaje: 'Perfil social registrado correctamente.',
            datos: perfil
        });
    } catch (error) {
        next(error);
    }
}

export async function modificarPerfilSocial(req, res, next) {
    try {
        const { redSocialId, usuarioId } = req.params;

        if (!esIdPositivo(usuarioId) || !esIdPositivo(redSocialId)) {
            return res.status(400).json({
                error: 'Los IDs deben ser números enteros positivos.',
                detalles: []
            });
        }

        const errores = validarPerfilSocial({
            usuario_id: usuarioId,
            red_social_id: redSocialId,
            url_perfil: req.body?.url_perfil
        });

        if (errores.length > 0) {
            return res.status(400).json({
                error: 'Datos inválidos.',
                detalles: errores
            });
        }

        const perfil = await perfilSocialRepository.actualizarPerfil(
            usuarioId,
            redSocialId,
            req.body
        );

        if (!perfil) {
            return res.status(404).json({
                error: 'Perfil social no encontrado.',
                detalles: []
            });
        }

        res.status(200).json({
            mensaje: 'Perfil social actualizado correctamente.',
            datos: perfil
        });
    } catch (error) {
        next(error);
    }
}

export async function borrarPerfilSocial(req, res, next) {
    try {
        const { redSocialId, usuarioId } = req.params;

        if (!esIdPositivo(usuarioId) || !esIdPositivo(redSocialId)) {
            return res.status(400).json({
                error: 'Los IDs deben ser números enteros positivos.',
                detalles: []
            });
        }

        const perfil = await perfilSocialRepository.eliminarPerfil(
            usuarioId,
            redSocialId
        );

        if (!perfil) {
            return res.status(404).json({
                error: 'Perfil social no encontrado.',
                detalles: []
            });
        }

        res.status(200).json({
            mensaje: 'Perfil social eliminado correctamente.'
        });
    } catch (error) {
        next(error);
    }
}
