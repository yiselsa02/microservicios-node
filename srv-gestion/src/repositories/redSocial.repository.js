
import sql from '../config/database.js';

export async function obtenerTodas() {
    return await sql`
        SELECT id, nombre, creado_en
        FROM personal_management.red_social
        ORDER BY id
    `;
}

export async function obtenerPorId(id) {
    const resultado = await sql`
        SELECT id, nombre, creado_en
        FROM personal_management.red_social
        WHERE id = ${id}
    `;

    return resultado[0] || null;
}

export async function crearRedSocial(datos) {
    const resultado = await sql`
        INSERT INTO personal_management.red_social (nombre)
        VALUES (${datos.nombre.trim()})
        RETURNING id, nombre, creado_en
    `;

    return resultado[0];
}

export async function actualizarRedSocial(id, datos) {
    const resultado = await sql`
        UPDATE personal_management.red_social
        SET nombre = ${datos.nombre.trim()}
        WHERE id = ${id}
        RETURNING id, nombre, creado_en
    `;

    return resultado[0] || null;
}

export async function eliminarRedSocial(id) {
    const resultado = await sql`
        DELETE FROM personal_management.red_social
        WHERE id = ${id}
        RETURNING id
    `;

    return resultado[0] || null;
}
