import sql from '../config/database.js';

export async function buscarPorCorreo(correo) {
    const resultado = await sql`
        SELECT *
        FROM authentication.usuario
        WHERE LOWER(correo) = LOWER(${correo})
        LIMIT 1
    `;
    return resultado[0] || null;
}

export async function buscarPorId(id) {
    const resultado = await sql`
        SELECT id, nombre, correo, proveedor,
               correo_verificado, creado_en
        FROM authentication.usuario
        WHERE id = ${id}
        LIMIT 1
    `;
    return resultado[0] || null;
}

export async function crearUsuario(datos) {
    const resultado = await sql`
        INSERT INTO authentication.usuario
        (nombre, correo, contrasena, proveedor, correo_verificado)
        VALUES (
            ${datos.nombre},
            ${datos.correo},
            ${datos.contrasena},
            'local',
            FALSE
        )
        RETURNING id, nombre, correo, proveedor,
                  correo_verificado, creado_en
    `;
    return resultado[0];
}

export async function guardarTokenVerificacion(id, token, expiracion) {
    const resultado = await sql`
        UPDATE authentication.usuario
        SET token_verificacion = ${token},
            token_expiracion = ${expiracion}
        WHERE id = ${id}
        RETURNING id
    `;
    return resultado[0] || null;
}

export async function verificarCorreo(token) {
    const resultado = await sql`
        UPDATE authentication.usuario
        SET correo_verificado = TRUE,
            token_verificacion = NULL,
            token_expiracion = NULL,
            actualizado_en = NOW()
        WHERE token_verificacion = ${token}
          AND token_expiracion > NOW()
        RETURNING id, nombre, correo, correo_verificado
    `;
    return resultado[0] || null;
}

export async function buscarPorProveedor(proveedor, proveedorId) {
    const resultado = await sql`
        SELECT *
        FROM authentication.usuario
        WHERE proveedor = ${proveedor}
          AND proveedor_id = ${proveedorId}
        LIMIT 1
    `;
    return resultado[0] || null;
}

export async function crearUsuarioOAuth(datos) {
    const resultado = await sql`
        INSERT INTO authentication.usuario
        (nombre, correo, proveedor, proveedor_id, correo_verificado)
        VALUES (
            ${datos.nombre},
            ${datos.correo},
            ${datos.proveedor},
            ${datos.proveedorId},
            TRUE
        )
        RETURNING id, nombre, correo, proveedor,
                  correo_verificado, creado_en
    `;
    return resultado[0];
}

export async function vincularProveedorPorCorreo(datos) {
    const resultado = await sql`
        UPDATE authentication.usuario
        SET proveedor = ${datos.proveedor},
            proveedor_id = ${datos.proveedorId},
            correo_verificado = TRUE,
            actualizado_en = NOW()
        WHERE LOWER(correo) = LOWER(${datos.correo})
        RETURNING id, nombre, correo, proveedor,
                  correo_verificado, creado_en
    `;
    return resultado[0] || null;
}
