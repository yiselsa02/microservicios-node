
import sql from '../config/database.js';
import { Telefono } from '../models/domain.model.js';

const serializarTelefono = (telefono) => ({
    ...telefono,
    ...new Telefono(telefono).toJSON()
});

// Consultar todos los teléfonos activos
export async function obtenerTodos() {
    const telefonos = await sql`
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
        WHERE t.activo = TRUE
        AND u.estado = 1
        ORDER BY t.id
    `;
    return telefonos.map(serializarTelefono);
}

// Consultar teléfonos de un usuario
export async function obtenerPorUsuario(usuarioId) {
    const telefonos = await sql`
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
    return telefonos.map(serializarTelefono);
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
        RETURNING id, usuario_id, numero, tipo, activo, creado_en
    `;

    return serializarTelefono(telefonos[0]);
}

// Actualizar un teléfono
export async function actualizarTelefono(id, datos) {
    const { numero, tipo } = datos;

    const telefonos = await sql`
        UPDATE personal_management.telefono AS t
        SET
            numero = ${numero.trim()},
            tipo = ${tipo}
        WHERE id = ${id}
        AND activo = TRUE
        AND EXISTS (
            SELECT 1
            FROM personal_management.usuario u
            WHERE u.id = t.usuario_id
              AND u.estado = 1
        )
        RETURNING id, usuario_id, numero, tipo, activo, creado_en
    `;

    return telefonos.length > 0 ? serializarTelefono(telefonos[0]) : null;
}

// Eliminar un teléfono lógicamente
export async function eliminarTelefono(id) {
    const telefonos = await sql`
        UPDATE personal_management.telefono
        SET activo = FALSE
        WHERE id = ${id}
        AND activo = TRUE
        RETURNING id, usuario_id, numero, tipo, activo, creado_en
    `;

    return telefonos.length > 0 ? serializarTelefono(telefonos[0]) : null;
}
