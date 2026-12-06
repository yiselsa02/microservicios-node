import { obtenerTodos } from '../repositories/usuario.repository.js';

// Consultar todos los usuarios
export async function listarUsuarios(req, res, next) {
    try {
        const usuarios = await obtenerTodos();

        res.status(200).json(usuarios);

    } catch (error) {
        next(error);
    }
}