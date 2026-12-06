import sql from '../config/database.js';

// Consultar todas las personas activas
export async function obtenerTodos() {
    const usuarios = await sql`
        SELECT *
        FROM personal_management.usuario
        WHERE estado = 1
        ORDER BY id
    `;

    return usuarios;
}