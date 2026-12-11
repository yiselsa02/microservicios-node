import sql from '../config/database.js';

export async function buscarPorCorreo(correo) {
    const resultado = await sql`
        SELECT id, nombre, correo, contrasena, proveedor,
               correo_verificado, activo, creado_en
        FROM authentication.usuario
        WHERE LOWER(correo) = LOWER(${correo})
        LIMIT 1
    `;
    return resultado[0] || null;
}

export async function buscarPorId(id) {
    const resultado = await sql`
        SELECT id, nombre, correo, proveedor, correo_verificado, activo, creado_en
        FROM authentication.usuario
        WHERE id::text = ${String(id)}
          AND activo = TRUE
        LIMIT 1
    `;
    return resultado[0] || null;
}

export async function crearUsuario(datos) {
    const resultado = await sql`
        INSERT INTO authentication.usuario
            (nombre, correo, contrasena, proveedor, correo_verificado)
        VALUES (${datos.nombre}, ${datos.correo}, ${datos.contrasena}, 'local', FALSE)
        RETURNING id, nombre, correo, proveedor, correo_verificado, activo, creado_en
    `;
    return resultado[0];
}

export async function guardarTokenVerificacion(
    id,
    tokenHash,
    tokenExpiracion,
    codigoHash,
    codigoExpiracion
) {
    const resultado = await sql`
        UPDATE authentication.usuario
        SET token_verificacion = ${tokenHash},
            token_expiracion = ${tokenExpiracion},
            codigo_verificacion_hash = ${codigoHash},
            codigo_verificacion_expiracion = ${codigoExpiracion},
            intentos_verificacion = 0,
            actualizado_en = NOW()
        WHERE id = ${id} AND correo_verificado = FALSE
        RETURNING id
    `;
    return resultado[0] || null;
}

export async function verificarCorreo(tokenHash) {
    const resultado = await sql`
        UPDATE authentication.usuario
        SET correo_verificado = TRUE,
            token_verificacion = NULL,
            token_expiracion = NULL,
            codigo_verificacion_hash = NULL,
            codigo_verificacion_expiracion = NULL,
            intentos_verificacion = 0,
            actualizado_en = NOW()
        WHERE token_verificacion = ${tokenHash}
          AND token_expiracion > NOW()
          AND correo_verificado = FALSE
        RETURNING id, nombre, correo, correo_verificado
    `;
    return resultado[0] || null;
}

export async function buscarCodigoVerificacion(correo) {
    const resultado = await sql`
        SELECT id, codigo_verificacion_hash, codigo_verificacion_expiracion,
               intentos_verificacion
        FROM authentication.usuario
        WHERE LOWER(correo) = LOWER(${correo})
          AND correo_verificado = FALSE
        LIMIT 1
    `;
    return resultado[0] || null;
}

export async function incrementarIntentosVerificacion(id) {
    const resultado = await sql`
        UPDATE authentication.usuario
        SET intentos_verificacion = intentos_verificacion + 1,
            codigo_verificacion_hash = CASE
                WHEN intentos_verificacion + 1 >= 5 THEN NULL
                ELSE codigo_verificacion_hash
            END,
            codigo_verificacion_expiracion = CASE
                WHEN intentos_verificacion + 1 >= 5 THEN NULL
                ELSE codigo_verificacion_expiracion
            END,
            actualizado_en = NOW()
        WHERE id = ${id}
          AND correo_verificado = FALSE
          AND codigo_verificacion_expiracion > NOW()
          AND intentos_verificacion < 5
        RETURNING intentos_verificacion
    `;
    return resultado[0] || null;
}

export async function verificarCorreoConCodigo(id, codigoHash) {
    const resultado = await sql`
        UPDATE authentication.usuario
        SET correo_verificado = TRUE,
            token_verificacion = NULL,
            token_expiracion = NULL,
            codigo_verificacion_hash = NULL,
            codigo_verificacion_expiracion = NULL,
            intentos_verificacion = 0,
            actualizado_en = NOW()
        WHERE id = ${id}
          AND codigo_verificacion_hash = ${codigoHash}
          AND codigo_verificacion_expiracion > NOW()
          AND intentos_verificacion < 5
          AND correo_verificado = FALSE
        RETURNING id, nombre, correo, correo_verificado
    `;
    return resultado[0] || null;
}

export async function buscarPorProveedor(proveedor, proveedorId) {
    const resultado = await sql`
        SELECT u.id, u.nombre, u.correo, u.proveedor,
               u.correo_verificado, u.activo, u.creado_en
        FROM authentication.usuario u
        INNER JOIN authentication.usuario_proveedor up
            ON up.usuario_id::text = u.id::text
        WHERE up.proveedor = ${proveedor}
          AND up.proveedor_id = ${proveedorId}
        LIMIT 1
    `;
    if (resultado[0]) return resultado[0];

    // Soporta cuentas OAuth guardadas antes de introducir usuario_proveedor.
    const anterior = await sql`
        SELECT id, nombre, correo, proveedor, correo_verificado, activo, creado_en
        FROM authentication.usuario
        WHERE proveedor = ${proveedor} AND proveedor_id = ${proveedorId}
        LIMIT 1
    `;
    return anterior[0] || null;
}

export async function crearUsuarioOAuth(datos) {
    return sql.begin(async (tx) => {
        const resultado = await tx`
            INSERT INTO authentication.usuario
                (nombre, correo, proveedor, proveedor_id, correo_verificado,
                 contrasena)
            VALUES (${datos.nombre}, ${datos.correo}, ${datos.proveedor},
                    ${datos.proveedorId}, TRUE, NULL)
            RETURNING id, nombre, correo, proveedor, correo_verificado, activo, creado_en
        `;
        const usuario = resultado[0];
        await tx`
            INSERT INTO authentication.usuario_proveedor
                (usuario_id, proveedor, proveedor_id)
            VALUES (${usuario.id}, ${datos.proveedor}, ${datos.proveedorId})
        `;
        return usuario;
    });
}

export async function vincularProveedorPorCorreo(datos) {
    return sql.begin(async (tx) => {
        const encontrados = await tx`
            SELECT id, nombre, correo, proveedor, correo_verificado, activo, creado_en
            FROM authentication.usuario
            WHERE LOWER(correo) = LOWER(${datos.correo})
              AND activo = TRUE
            LIMIT 1
            FOR UPDATE
        `;
        const usuario = encontrados[0];
        if (!usuario) return null;

        const vinculacion = await tx`
            INSERT INTO authentication.usuario_proveedor
                (usuario_id, proveedor, proveedor_id)
            VALUES (${usuario.id}, ${datos.proveedor}, ${datos.proveedorId})
            ON CONFLICT (proveedor, proveedor_id) DO NOTHING
            RETURNING usuario_id
        `;
        if (!vinculacion[0]) {
            const existente = await tx`
                SELECT usuario_id
                FROM authentication.usuario_proveedor
                WHERE proveedor = ${datos.proveedor}
                  AND proveedor_id = ${datos.proveedorId}
                LIMIT 1
            `;
            if (String(existente[0]?.usuario_id) !== String(usuario.id)) {
                return null;
            }
        }
        await tx`
            UPDATE authentication.usuario
            SET correo_verificado = TRUE,
                contrasena = CASE WHEN correo_verificado = FALSE
                                  THEN NULL ELSE contrasena END,
                token_verificacion = NULL,
                token_expiracion = NULL,
                codigo_verificacion_hash = NULL,
                codigo_verificacion_expiracion = NULL,
                intentos_verificacion = 0,
                actualizado_en = NOW()
            WHERE id = ${usuario.id}
        `;
        return { ...usuario, correo_verificado: true };
    });
}

export async function listarUsuarios() {
    return sql`
        SELECT id, nombre, correo, proveedor, correo_verificado, activo,
               creado_en, actualizado_en
        FROM authentication.usuario
        ORDER BY creado_en DESC, id DESC
    `;
}

export async function actualizarNombreUsuario(id, nombre) {
    const resultado = await sql`
        UPDATE authentication.usuario
        SET nombre = ${nombre.trim()},
            actualizado_en = NOW()
        WHERE id::text = ${String(id)}
          AND activo = TRUE
        RETURNING id, nombre, correo, proveedor, correo_verificado, activo,
                  creado_en, actualizado_en
    `;
    return resultado[0] || null;
}

export async function desactivarUsuario(id) {
    const resultado = await sql`
        UPDATE authentication.usuario
        SET activo = FALSE,
            actualizado_en = NOW()
        WHERE id::text = ${String(id)}
          AND activo = TRUE
        RETURNING id, nombre, correo, proveedor, correo_verificado, activo,
                  creado_en, actualizado_en
    `;
    return resultado[0] || null;
}

export async function reactivarUsuario(id) {
    const resultado = await sql`
        UPDATE authentication.usuario
        SET activo = TRUE,
            actualizado_en = NOW()
        WHERE id::text = ${String(id)}
          AND activo = FALSE
        RETURNING id, nombre, correo, proveedor, correo_verificado, activo,
                  creado_en, actualizado_en
    `;
    return resultado[0] || null;
}

export async function guardarEstadoOAuth(
    proveedor,
    estadoHash,
    expiracion,
    redirectUri = null
) {
    const resultado = await sql`
        INSERT INTO authentication.oauth_estado
            (proveedor, estado_hash, expiracion, redirect_uri)
        VALUES (${proveedor}, ${estadoHash}, ${expiracion}, ${redirectUri})
        RETURNING id
    `;
    return resultado[0];
}

export async function consumirEstadoOAuth(proveedor, estadoHash) {
    const resultado = await sql`
        DELETE FROM authentication.oauth_estado
        WHERE proveedor = ${proveedor}
          AND estado_hash = ${estadoHash}
          AND expiracion > NOW()
        RETURNING id, redirect_uri
    `;
    return resultado[0] || null;
}

export async function guardarCodigoOAuth(usuarioId, codigoHash, expiracion) {
    const resultado = await sql`
        INSERT INTO authentication.oauth_codigo (usuario_id, codigo_hash, expiracion)
        VALUES (${usuarioId}, ${codigoHash}, ${expiracion})
        RETURNING id
    `;
    return resultado[0];
}

export async function consumirCodigoOAuth(codigoHash) {
    const resultado = await sql`
        UPDATE authentication.oauth_codigo
        SET usado = TRUE
        WHERE codigo_hash = ${codigoHash}
          AND expiracion > NOW()
          AND usado = FALSE
        RETURNING usuario_id
    `;
    return resultado[0] || null;
}
