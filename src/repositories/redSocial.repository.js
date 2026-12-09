
import sql from '../config/database.js';
import { RedSocial } from '../models/domain.model.js';

const serializarRedSocial = (red) => ({
    ...red,
    ...new RedSocial(red).toJSON()
});

export async function obtenerTodas() {
    const redes = await sql`
        SELECT id, nombre, creado_en
        FROM personal_management.red_social
        ORDER BY id
    `;
    return redes.map(serializarRedSocial);
}

export async function obtenerPorId(id) {
    const resultado = await sql`
        SELECT id, nombre, creado_en
        FROM personal_management.red_social
        WHERE id = ${id}
    `;

    return resultado[0] ? serializarRedSocial(resultado[0]) : null;
}

export async function crearRedSocial(datos) {
    const resultado = await sql`
        INSERT INTO personal_management.red_social (nombre)
        VALUES (${datos.nombre.trim()})
        RETURNING id, nombre, creado_en
    `;

    return serializarRedSocial(resultado[0]);
}

export async function actualizarRedSocial(id, datos) {
    const resultado = await sql`
        UPDATE personal_management.red_social
        SET nombre = ${datos.nombre.trim()}
        WHERE id = ${id}
        RETURNING id, nombre, creado_en
    `;

    return resultado[0] ? serializarRedSocial(resultado[0]) : null;
}

export async function eliminarRedSocial(id) {
    const resultado = await sql`
        DELETE FROM personal_management.red_social
        WHERE id = ${id}
        RETURNING id
    `;

    return resultado[0] || null;
}
