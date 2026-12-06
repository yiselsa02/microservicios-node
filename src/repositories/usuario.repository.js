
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

// Consultar una persona por su ID
export async function obtenerPorId(id) {
    const usuarios = await sql`
        SELECT
            u.id,
            u.nombres,
            u.apellidos,
            u.fecha_nacimiento,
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
        ...usuarios[0],
        telefonos,
        perfiles_sociales: perfiles
    };
}

// Registrar una persona
export async function crearUsuario(datos) {
    const {
        nombres,
        apellidos,
        fecha_nacimiento,
        ciudad
    } = datos;

    const usuarios = await sql`
        INSERT INTO personal_management.usuario (
            nombres,
            apellidos,
            fecha_nacimiento,
            ciudad
        )
        VALUES (
            ${nombres},
            ${apellidos},
            ${fecha_nacimiento},
            ${ciudad}
        )
        RETURNING *
    `;

    return usuarios[0];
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
            nombres = ${nombres},
            apellidos = ${apellidos},
            fecha_nacimiento = ${fecha_nacimiento},
            ciudad = ${ciudad},
            actualizado_en = CURRENT_TIMESTAMP
        WHERE id = ${id}
        AND estado = 1
        RETURNING *
    `;

    if (usuarios.length === 0) {
        return null;
    }

    return usuarios[0];
}

// Eliminar una persona lógicamente
export async function eliminarUsuario(id) {
    const usuarios = await sql`
        UPDATE personal_management.usuario
        SET
            estado = 0,
            actualizado_en = CURRENT_TIMESTAMP
        WHERE id = ${id}
        AND estado = 1
        RETURNING *
    `;

    if (usuarios.length === 0) {
        return null;
    }

    return usuarios[0];
}
