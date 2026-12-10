
import sql from '../config/database.js';
import { Persona } from '../models/domain.model.js';

const serializarPersona = (usuario) => ({
    ...usuario,
    ...new Persona(usuario).toJSON()
});

// Consultar todas las personas activas
export async function obtenerTodos() {
    const usuarios = await sql`
        SELECT
            id,
            auth_usuario_id,
            nombres,
            apellidos,
            fecha_nacimiento,
            EXTRACT(YEAR FROM AGE(CURRENT_DATE, fecha_nacimiento))::INTEGER AS edad,
            ciudad,
            estado
        FROM personal_management.usuario
        WHERE estado = 1
        ORDER BY id
    `;

    return usuarios.map(serializarPersona);
}

// Conjunto completo consumido por el microservicio de reportes.
export async function obtenerTodosParaReporte() {
    const usuarios = await sql`
        SELECT
            u.id,
            u.auth_usuario_id,
            u.nombres,
            u.apellidos,
            u.fecha_nacimiento,
            EXTRACT(YEAR FROM AGE(CURRENT_DATE, u.fecha_nacimiento))::INTEGER AS edad,
            u.ciudad,
            u.estado,
            COALESCE(
                jsonb_agg(DISTINCT jsonb_build_object(
                    'id', t.id,
                    'numero', t.numero,
                    'tipo', t.tipo,
                    'activo', t.activo
                )) FILTER (WHERE t.id IS NOT NULL),
                '[]'::jsonb
            ) AS telefonos,
            COALESCE(
                jsonb_agg(DISTINCT jsonb_build_object(
                    'red_social_id', r.id,
                    'red_social', r.nombre,
                    'url_perfil', ps.url_perfil
                )) FILTER (WHERE ps.usuario_id IS NOT NULL),
                '[]'::jsonb
            ) AS perfiles_sociales
        FROM personal_management.usuario u
        LEFT JOIN personal_management.telefono t
            ON t.usuario_id = u.id
        LEFT JOIN personal_management.perfil_social ps
            ON ps.usuario_id = u.id
        LEFT JOIN personal_management.red_social r
            ON r.id = ps.red_social_id
        WHERE u.estado = 1
        GROUP BY u.id
        ORDER BY u.id
    `;

    return usuarios.map(serializarPersona);
}

// Consultar una persona por su ID
export async function obtenerPorId(id) {
    const usuarios = await sql`
        SELECT
            u.id,
            u.auth_usuario_id,
            u.nombres,
            u.apellidos,
            u.fecha_nacimiento,
            EXTRACT(YEAR FROM AGE(CURRENT_DATE, u.fecha_nacimiento))::INTEGER AS edad,
            u.ciudad,
            u.estado,
            u.creado_en,
            u.actualizado_en
        FROM personal_management.usuario u
        WHERE u.id = ${id}
        AND u.estado = 1
    `;

    if (usuarios.length === 0) {
        return null;
    }

    const telefonos = await sql`
        SELECT id, numero, tipo
        FROM personal_management.telefono
        WHERE usuario_id = ${id}
        AND activo = TRUE
    `;

    const perfiles = await sql`
        SELECT
            r.id AS red_social_id,
            r.nombre AS red_social,
            p.url_perfil
        FROM personal_management.perfil_social p
        INNER JOIN personal_management.red_social r
            ON p.red_social_id = r.id
        WHERE p.usuario_id = ${id}
    `;

    return {
        ...serializarPersona({
            ...usuarios[0],
            telefonos,
            perfiles_sociales: perfiles
        }),
        telefonos,
        perfiles_sociales: perfiles
    };
}

export async function obtenerPorCuenta(authUsuarioId) {
    const usuarios = await sql`
        SELECT
            u.id,
            u.auth_usuario_id,
            u.nombres,
            u.apellidos,
            u.fecha_nacimiento,
            EXTRACT(YEAR FROM AGE(CURRENT_DATE, u.fecha_nacimiento))::INTEGER AS edad,
            u.ciudad,
            u.estado
        FROM personal_management.usuario u
        WHERE u.auth_usuario_id = ${authUsuarioId}
          AND u.estado = 1
        LIMIT 1
    `;

    return usuarios.length ? serializarPersona(usuarios[0]) : null;
}

export async function actualizarVinculo(id, authUsuarioId) {
    const usuarios = await sql`
        UPDATE personal_management.usuario
        SET
            auth_usuario_id = ${authUsuarioId},
            actualizado_en = CURRENT_TIMESTAMP
        WHERE id = ${id}
          AND estado = 1
        RETURNING
            id,
            auth_usuario_id,
            nombres,
            apellidos,
            fecha_nacimiento,
            EXTRACT(YEAR FROM AGE(CURRENT_DATE, fecha_nacimiento))::INTEGER AS edad,
            ciudad,
            estado
    `;

    return usuarios.length ? serializarPersona(usuarios[0]) : null;
}

// Registrar una persona
export async function crearUsuario(datos) {
    const {
        nombres,
        apellidos,
        fecha_nacimiento,
        ciudad,
        auth_usuario_id = null
    } = datos;

    const usuarios = await sql`
        INSERT INTO personal_management.usuario (
            nombres,
            apellidos,
            fecha_nacimiento,
            ciudad,
            auth_usuario_id
        )
        VALUES (
            ${nombres.trim()},
            ${apellidos.trim()},
            ${fecha_nacimiento},
            ${ciudad.trim()},
            ${auth_usuario_id}
        )
        RETURNING
            id,
            nombres,
            apellidos,
            fecha_nacimiento,
            EXTRACT(YEAR FROM AGE(CURRENT_DATE, fecha_nacimiento))::INTEGER AS edad,
            ciudad,
            estado,
            auth_usuario_id
    `;

    return serializarPersona(usuarios[0]);
}

// Actualizar los datos de una persona
export async function actualizarUsuario(id, datos) {
    const {
        nombres,
        apellidos,
        fecha_nacimiento,
        ciudad
    } = datos;

    const usuarios = await sql`
        UPDATE personal_management.usuario
        SET
            nombres = ${nombres.trim()},
            apellidos = ${apellidos.trim()},
            fecha_nacimiento = ${fecha_nacimiento},
            ciudad = ${ciudad.trim()},
            actualizado_en = CURRENT_TIMESTAMP
        WHERE id = ${id}
        AND estado = 1
        RETURNING
            id,
            nombres,
            apellidos,
            fecha_nacimiento,
            EXTRACT(YEAR FROM AGE(CURRENT_DATE, fecha_nacimiento))::INTEGER AS edad,
            ciudad,
            estado
    `;

    if (usuarios.length === 0) {
        return null;
    }

    return serializarPersona(usuarios[0]);
}

// Eliminar una persona lógicamente
export async function eliminarUsuario(id) {
    const usuarios = await sql`
        UPDATE personal_management.usuario
        SET
            estado = 0,
            auth_usuario_id = NULL,
            actualizado_en = CURRENT_TIMESTAMP
        WHERE id = ${id}
        AND estado = 1
        RETURNING
            id,
            nombres,
            apellidos,
            fecha_nacimiento,
            EXTRACT(YEAR FROM AGE(CURRENT_DATE, fecha_nacimiento))::INTEGER AS edad,
            ciudad,
            estado
    `;

    if (usuarios.length === 0) {
        return null;
    }

    return serializarPersona(usuarios[0]);
}
