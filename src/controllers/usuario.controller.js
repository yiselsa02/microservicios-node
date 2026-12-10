
import {
    obtenerTodos,
    obtenerTodosParaReporte,
    obtenerPorId,
    obtenerPorCuenta,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario
} from '../repositories/usuario.repository.js';

import { validarUsuario } from '../validators/usuario.validator.js';
import { esIdPositivo } from '../utils/validation.js';

// Consultar todos los usuarios
export async function listarUsuarios(req, res, next) {
    try {
        const usuarios = await obtenerTodos();

        res.status(200).json(usuarios);

    } catch (error) {
        next(error);
    }
}

export async function listarUsuariosParaReporte(req, res, next) {
    try {
        const usuarios = await obtenerTodosParaReporte();
        return res.status(200).json(usuarios);
    } catch (error) {
        return next(error);
    }
}

// Consultar un usuario por su ID
export async function consultarUsuario(req, res, next) {
    try {
        const { id } = req.params;

        if (!esIdPositivo(id)) {
            return res.status(400).json({
                error: 'El ID debe ser un entero positivo.',
                detalles: []
            });
        }

        const usuario = await obtenerPorId(id);

        if (!usuario) {
            return res.status(404).json({
                error: 'Usuario no encontrado',
                detalles: []
            });
        }

        res.status(200).json(usuario);

    } catch (error) {
        next(error);
    }
}

export async function consultarPersonaPorCuenta(req, res, next) {
    try {
        const { authUsuarioId } = req.params;

        if (!/^[1-9]\d*$/.test(String(authUsuarioId))) {
            return res.status(400).json({
                error: 'El ID de cuenta debe ser un entero positivo.',
                detalles: []
            });
        }

        const usuario = await obtenerPorCuenta(authUsuarioId);
        if (!usuario) {
            return res.status(404).json({
                error: 'No hay una persona vinculada a esta cuenta.',
                detalles: []
            });
        }

        return res.status(200).json(usuario);
    } catch (error) {
        return next(error);
    }
}

// Registrar un usuario
export async function registrarUsuario(req, res, next) {
    try {
        const errores = validarUsuario(req.body);

        if (errores.length > 0) {
            return res.status(400).json({
                error: 'Los datos enviados no son válidos.',
                detalles: errores
            });
        }

        const usuario = await crearUsuario(req.body);

        res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario
        });

    } catch (error) {
        next(error);
    }
}

// Actualizar un usuario
export async function modificarUsuario(req, res, next) {
    try {
        const { id } = req.params;

        if (!esIdPositivo(id)) {
            return res.status(400).json({
                error: 'El ID debe ser un entero positivo.',
                detalles: []
            });
        }

        const errores = validarUsuario(req.body);

        if (errores.length > 0) {
            return res.status(400).json({
                error: 'Los datos enviados no son válidos.',
                detalles: errores
            });
        }

        const usuario = await actualizarUsuario(id, req.body);

        if (!usuario) {
            return res.status(404).json({
                error: 'Usuario no encontrado',
                detalles: []
            });
        }

        res.status(200).json({
            mensaje: 'Usuario actualizado correctamente',
            usuario
        });

    } catch (error) {
        next(error);
    }
}

// Eliminar un usuario lógicamente
export async function borrarUsuario(req, res, next) {
    try {
        const { id } = req.params;

        if (!esIdPositivo(id)) {
            return res.status(400).json({
                error: 'El ID debe ser un entero positivo.',
                detalles: []
            });
        }

        const usuario = await eliminarUsuario(id);

        if (!usuario) {
            return res.status(404).json({
                error: 'Usuario no encontrado',
                detalles: []
            });
        }

        res.status(200).json({
            mensaje: 'Usuario eliminado correctamente',
            usuario
        });

    } catch (error) {
        next(error);
    }
}
