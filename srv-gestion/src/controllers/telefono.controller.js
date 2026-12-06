
import {
    obtenerTodos,
    obtenerPorUsuario,
    crearTelefono,
    actualizarTelefono,
    eliminarTelefono
} from '../repositories/telefono.repository.js';

import { validarTelefono } from '../validators/telefono.validator.js';

// Validar que un ID sea un entero positivo
function validarId(id) {
    const valor = String(id);

    return (
        /^\d+$/.test(valor) &&
        Number.isSafeInteger(Number(valor)) &&
        Number(valor) > 0
    );
}

// Consultar todos los teléfonos
export async function listarTelefonos(req, res, next) {
    try {
        const telefonos = await obtenerTodos();
        res.status(200).json(telefonos);
    } catch (error) {
        next(error);
    }
}

// Consultar teléfonos de un usuario
export async function listarTelefonosUsuario(req, res, next) {
    try {
        const { usuarioId } = req.params;

        if (!validarId(usuarioId)) {
            return res.status(400).json({
                error: 'El ID del usuario debe ser un entero positivo.',
                detalles: []
            });
        }

        const telefonos = await obtenerPorUsuario(usuarioId);

        res.status(200).json(telefonos);
    } catch (error) {
        next(error);
    }
}

// Registrar un teléfono
export async function registrarTelefono(req, res, next) {
    try {
        const { usuario_id } = req.body;

        if (!validarId(usuario_id)) {
            return res.status(400).json({
                error: 'Debe enviar un usuario_id válido.',
                detalles: []
            });
        }

        const errores = validarTelefono(req.body);

        if (errores.length > 0) {
            return res.status(400).json({
                error: 'Los datos enviados no son válidos.',
                detalles: errores
            });
        }

        const telefono = await crearTelefono(usuario_id, req.body);

        if (!telefono) {
            return res.status(404).json({
                error: 'El usuario no existe o está inactivo.',
                detalles: []
            });
        }

        res.status(201).json({
            mensaje: 'Teléfono registrado correctamente.',
            telefono
        });
    } catch (error) {
        next(error);
    }
}

// Actualizar un teléfono
export async function modificarTelefono(req, res, next) {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                error: 'El ID del teléfono debe ser un entero positivo.',
                detalles: []
            });
        }

        const errores = validarTelefono(req.body);

        if (errores.length > 0) {
            return res.status(400).json({
                error: 'Los datos enviados no son válidos.',
                detalles: errores
            });
        }

        const telefono = await actualizarTelefono(id, req.body);

        if (!telefono) {
            return res.status(404).json({
                error: 'Teléfono no encontrado.',
                detalles: []
            });
        }

        res.status(200).json({
            mensaje: 'Teléfono actualizado correctamente.',
            telefono
        });
    } catch (error) {
        next(error);
    }
}

// Eliminar un teléfono
export async function borrarTelefono(req, res, next) {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                error: 'El ID del teléfono debe ser un entero positivo.',
                detalles: []
            });
        }

        const telefono = await eliminarTelefono(id);

        if (!telefono) {
            return res.status(404).json({
                error: 'Teléfono no encontrado.',
                detalles: []
            });
        }

        res.status(200).json({
            mensaje: 'Teléfono eliminado correctamente.',
            telefono
        });
    } catch (error) {
        next(error);
    }
}
