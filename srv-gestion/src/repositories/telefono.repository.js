
import sql from '../config/database.js';

// Consultar todos los teléfonos activos
export async function obtenerTodos() {
    return await sql`
        SELECT
            t.id,
            t.usuario_id,
            t.numero,
            t.tipo,
            t.activo,
            t.creado_en
        FROM personal_management.telefono t
        WHERE t.activo = TRUE
        ORDER BY t.id
    `;
}

// Consultar teléfonos de un usuario
export async function obtenerPorUsuario(usuarioId) {
    return await sql`
        SELECT
            t.id,
            t.usuario_id,
            t.numero,
            t.tipo,
            t.activo,
            t.creado_en
        FROM personal_management.telefono t
        INNER JOIN personal_management.usuario u
            ON t.usuario_id = u.id
        WHERE t.usuario_id = ${usuarioId}
        AND t.activo = TRUE
        AND u.estado = 1
        ORDER BY t.id
    `;
}

// Registrar un teléfono
export async function crearTelefono(usuarioId, datos) {
    const usuarios = await sql`
        SELECT id
        FROM personal_management.usuario
        WHERE id = ${usuarioId}
        AND estado = 1
    `;

    if (usuarios.length === 0) {
        return null;
    }

    const { numero, tipo } = datos;

    const telefonos = await sql`
        INSERT INTO personal_management.telefono (
            usuario_id,
            numero,
            tipo
        )
        VALUES (
            ${usuarioId},
            ${numero.trim()},
            ${tipo}
        )
        RETURNING *
    `;

    return telefonos[0];
}

// Actualizar un teléfono
export async function actualizarTelefono(id, datos) {
    const { numero, tipo } = datos;

    const telefonos = await sql`
        UPDATE personal_management.telefono
        SET
            numero = ${numero.trim()},
            tipo = ${tipo}
        WHERE id = ${id}
        AND activo = TRUE
        RETURNING *
    `;

    return telefonos.length > 0 ? telefonos[0] : null;
}

// Eliminar un teléfono lógicamente
export async function eliminarTelefono(id) {
    const telefonos = await sql`
        UPDATE personal_management.telefono
        SET activo = FALSE
        WHERE id = ${id}
        AND activo = TRUE
        RETURNING *
    `;

    return telefonos.length > 0 ? telefonos[0] : null;
}
