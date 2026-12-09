
import sql from '../config/database.js';
import { PerfilSocial } from '../models/domain.model.js';

const serializarPerfil = (perfil) => ({
    ...perfil,
    ...new PerfilSocial(perfil).toJSON()
});

export async function obtenerTodos() {
    const perfiles = await sql`
        SELECT
            ps.usuario_id,
            ps.red_social_id,
            ps.url_perfil,
            ps.creado_en,
            u.nombres,
            u.apellidos,
            rs.nombre AS red_social
        FROM personal_management.perfil_social ps
        INNER JOIN personal_management.usuario u
            ON ps.usuario_id = u.id
        INNER JOIN personal_management.red_social rs
            ON ps.red_social_id = rs.id
        WHERE u.estado = 1
        ORDER BY ps.usuario_id, ps.red_social_id
    `;
    return perfiles.map(serializarPerfil);
}

export async function obtenerPorUsuario(usuarioId) {
    const perfiles = await sql`
        SELECT
            ps.usuario_id,
            ps.red_social_id,
            ps.url_perfil,
            ps.creado_en,
            rs.nombre AS red_social
        FROM personal_management.perfil_social ps
        INNER JOIN personal_management.usuario u
            ON ps.usuario_id = u.id
        INNER JOIN personal_management.red_social rs
            ON ps.red_social_id = rs.id
        WHERE ps.usuario_id = ${usuarioId}
          AND u.estado = 1
        ORDER BY ps.red_social_id
    `;
    return perfiles.map(serializarPerfil);
}

export async function crearPerfil(datos) {
    const usuario = await sql`
        SELECT id
        FROM personal_management.usuario
        WHERE id = ${datos.usuario_id}
          AND estado = 1
    `;

    if (usuario.length === 0) {
        return { error: 'usuario' };
    }

    const red = await sql`
        SELECT id
        FROM personal_management.red_social
        WHERE id = ${datos.red_social_id}
    `;

    if (red.length === 0) {
        return { error: 'red' };
    }

    const resultado = await sql`
        INSERT INTO personal_management.perfil_social
            (usuario_id, red_social_id, url_perfil)
        VALUES
            (${datos.usuario_id}, ${datos.red_social_id}, ${datos.url_perfil.trim()})
        RETURNING usuario_id, red_social_id, url_perfil, creado_en
    `;

    return serializarPerfil(resultado[0]);
}

export async function actualizarPerfil(usuarioId, redSocialId, datos) {
    const resultado = await sql`
        UPDATE personal_management.perfil_social
        SET url_perfil = ${datos.url_perfil.trim()}
        WHERE usuario_id = ${usuarioId}
          AND red_social_id = ${redSocialId}
          AND EXISTS (
              SELECT 1
              FROM personal_management.usuario u
              WHERE u.id = personal_management.perfil_social.usuario_id
                AND u.estado = 1
          )
        RETURNING usuario_id, red_social_id, url_perfil, creado_en
    `;

    return resultado[0] ? serializarPerfil(resultado[0]) : null;
}

export async function eliminarPerfil(usuarioId, redSocialId) {
    const resultado = await sql`
        DELETE FROM personal_management.perfil_social
        WHERE usuario_id = ${usuarioId}
          AND red_social_id = ${redSocialId}
        RETURNING usuario_id, red_social_id
    `;

    return resultado[0] || null;
}
