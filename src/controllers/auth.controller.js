import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes, randomInt, createHash } from 'node:crypto';

import {
    buscarPorCorreo,
    buscarPorId,
    buscarPorProveedor,
    listarUsuarios,
    actualizarNombreUsuario,
    desactivarUsuario,
    reactivarUsuario,
    crearUsuario,
    guardarTokenVerificacion,
    verificarCorreo,
    crearUsuarioOAuth,
    vincularProveedorPorCorreo,
    guardarEstadoOAuth,
    consumirEstadoOAuth,
    guardarCodigoOAuth,
    consumirCodigoOAuth,
    buscarCodigoVerificacion,
    incrementarIntentosVerificacion,
    verificarCorreoConCodigo
} from '../repositories/usuario.repository.js';

import {
    validarRegistro,
    validarLogin,
    validarCodigoVerificacion
} from '../validators/auth.validator.js';

import { enviarCorreoVerificacion } from '../services/email.service.js';

import {
    obtenerUrlGoogle,
    obtenerUrlFacebook,
    intercambiarCodigoGoogle,
    intercambiarCodigoFacebook
} from '../services/oauth.service.js';
import { obtenerDestinoOAuth } from '../services/oauth-redirect.service.js';

// GENERAR HASH SHA-256
function generarHash(valor) {
    return createHash('sha256').update(valor).digest('hex');
}

const hashContrasenaInexistente = bcrypt.hash(
    randomBytes(32).toString('hex'),
    12
);

const estrategiasOAuth = {
    google: {
        url: obtenerUrlGoogle,
        intercambiar: intercambiarCodigoGoogle
    },
    facebook: {
        url: obtenerUrlFacebook,
        intercambiar: intercambiarCodigoFacebook
    }
};

const estrategiaLoginLocal = {
    async autenticar(correo, contrasena) {
        const usuario = await buscarPorCorreo(correo);
        const hashComparacion = usuario?.contrasena ||
            await hashContrasenaInexistente;
        const valido = await bcrypt.compare(contrasena, hashComparacion);
        return valido && usuario?.activo !== false ? usuario : null;
    }
};

// GENERAR JWT
function generarJWT(usuario) {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET no está configurada.');
    }

    return jwt.sign(
        { id: usuario.id, correo: usuario.correo },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
    );
}

// REGISTRAR USUARIO CON CORREO Y CONTRASEÑA
export async function registrar(req, res) {
    try {
        const errores = validarRegistro(req.body || {});

        if (errores.length) {
            return res.status(400).json({
                error: 'Datos incorrectos.',
                detalles: errores
            });
        }

        const nombre = req.body.nombre.trim();
        const correo = req.body.correo.trim().toLowerCase();

        if (await buscarPorCorreo(correo)) {
            return res.status(409).json({
                error: 'El correo ya está registrado.',
                detalles: []
            });
        }

        const contrasena = await bcrypt.hash(
            req.body.password ?? req.body.contrasena,
            12
        );

        const usuario = await crearUsuario({
            nombre,
            correo,
            contrasena
        });

        const token = randomBytes(32).toString('hex');
        const codigo = String(randomInt(0, 100000000)).padStart(8, '0');
        const tokenExpiracion = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const codigoExpiracion = new Date(Date.now() + 15 * 60 * 1000);

        await guardarTokenVerificacion(
            usuario.id,
            generarHash(token),
            tokenExpiracion,
            await bcrypt.hash(codigo, 10),
            codigoExpiracion
        );

        const baseUrl = (
            process.env.API_URL || 'http://localhost:3001'
        ).replace(/\/$/, '');

        await enviarCorreoVerificacion({
            nombre,
            correo,
            enlace: `${baseUrl}/api/auth/verificar-correo?token=${token}`,
            codigo
        });

        return res.status(201).json({
            mensaje: 'Registro exitoso. Revisa tu correo para verificar la cuenta.',
            usuario
        });

    } catch (error) {
        console.error('Registro:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                error: 'El correo ya está registrado.',
                detalles: []
            });
        }

        return res.status(500).json({
            error: 'No se pudo completar el registro.',
            detalles: []
        });
    }
}

// INICIAR SESIÓN LOCAL
export async function iniciarSesion(req, res) {
    try {
        const errores = validarLogin(req.body || {});

        if (errores.length) {
            return res.status(400).json({
                error: 'Datos incorrectos.',
                detalles: errores
            });
        }

        const correo = req.body.correo.trim().toLowerCase();
        const usuario = await estrategiaLoginLocal.autenticar(
            correo,
            req.body.password ?? req.body.contrasena
        );
        if (!usuario) {
            return res.status(401).json({
                error: 'Correo o contraseña incorrectos.',
                detalles: []
            });
        }

        if (!usuario.correo_verificado) {
            return res.status(403).json({
                error: 'Debes verificar tu correo antes de iniciar sesión.',
                detalles: []
            });
        }

        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso.',
            token: generarJWT(usuario),
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo
            }
        });

    } catch (error) {
        console.error('Login:', error.message);

        return res.status(500).json({
            error: 'Error interno al iniciar sesión.',
            detalles: []
        });
    }
}

// VERIFICAR CORREO
export async function confirmarCorreo(req, res) {
    try {
        const token = req.query.token;

        if (typeof token !== 'string' || !token) {
            return res.status(400).json({
                error: 'Falta el token de verificación.',
                detalles: []
            });
        }

        const usuario = await verificarCorreo(generarHash(token));

        if (!usuario) {
            return res.status(400).json({
                error: 'Token inválido o expirado.',
                detalles: []
            });
        }

        return res.status(200).json({
            mensaje: 'Correo verificado correctamente.',
            usuario
        });

    } catch (error) {
        console.error('Verificación:', error.message);

        return res.status(500).json({
            error: 'No se pudo verificar el correo.',
            detalles: []
        });
    }
}

// REENVIAR CORREO DE VERIFICACIÓN
export async function reenviarVerificacion(req, res) {
    try {
        const correo = typeof req.body?.correo === 'string'
            ? req.body.correo.trim().toLowerCase()
            : '';

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
            return res.status(400).json({
                error: 'El correo electrónico no es válido.',
                detalles: []
            });
        }

        const usuario = await buscarPorCorreo(correo);

        // Respuesta genérica para no revelar qué correos están registrados.
        if (
            !usuario ||
            usuario.correo_verificado ||
            usuario.proveedor !== 'local'
        ) {
            return res.status(200).json({
                mensaje: 'Si la cuenta necesita verificación, se enviará un correo.'
            });
        }

        const token = randomBytes(32).toString('hex');
        const codigo = String(randomInt(0, 100000000)).padStart(8, '0');
        const tokenExpiracion = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const codigoExpiracion = new Date(Date.now() + 15 * 60 * 1000);

        await guardarTokenVerificacion(
            usuario.id,
            generarHash(token),
            tokenExpiracion,
            await bcrypt.hash(codigo, 10),
            codigoExpiracion
        );

        const baseUrl = (
            process.env.API_URL || 'http://localhost:3001'
        ).replace(/\/$/, '');

        await enviarCorreoVerificacion({
            nombre: usuario.nombre,
            correo: usuario.correo,
            enlace: `${baseUrl}/api/auth/verificar-correo?token=${token}`,
            codigo
        });

        return res.status(200).json({
            mensaje: 'Si la cuenta necesita verificación, se enviará un correo.'
        });

    } catch (error) {
        console.error('Reenvío de verificación:', error.message);

        return res.status(500).json({
            error: 'No se pudo reenviar el correo de verificación.',
            detalles: []
        });
    }
}

export async function confirmarCodigo(req, res) {
    try {
        const errores = validarCodigoVerificacion(req.body || {});
        if (errores.length) {
            return res.status(400).json({ error: 'Datos incorrectos.', detalles: errores });
        }

        const correo = req.body.correo.trim().toLowerCase();
        const registro = await buscarCodigoVerificacion(correo);
        if (!registro || !registro.codigo_verificacion_hash ||
            new Date(registro.codigo_verificacion_expiracion) <= new Date() ||
            registro.intentos_verificacion >= 5) {
            return res.status(400).json({
                error: 'El código es inválido, expiró o ya no está disponible.',
                detalles: []
            });
        }

        const coincide = await bcrypt.compare(
            req.body.codigo,
            registro.codigo_verificacion_hash
        );
        if (!coincide) {
            await incrementarIntentosVerificacion(registro.id);
            return res.status(400).json({
                error: 'El código es inválido, expiró o ya no está disponible.',
                detalles: []
            });
        }

        const usuario = await verificarCorreoConCodigo(
            registro.id,
            registro.codigo_verificacion_hash
        );
        if (!usuario) {
            return res.status(400).json({
                error: 'El código es inválido, expiró o ya no está disponible.',
                detalles: []
            });
        }
        return res.status(200).json({
            mensaje: 'Correo verificado correctamente.',
            usuario
        });
    } catch (error) {
        console.error('Verificación por código:', error.message);
        return res.status(500).json({
            error: 'No se pudo verificar el correo.',
            detalles: []
        });
    }
}

// PROCESAR IDENTIDAD DEVUELTA POR GOOGLE O FACEBOOK
async function procesarOAuth(datos, proveedor) {
    const correo = typeof datos.correo === 'string'
        ? datos.correo.trim().toLowerCase()
        : '';
    if (typeof datos.proveedorId !== 'string' ||
        !datos.proveedorId || datos.proveedorId.length > 255 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        throw new Error('El proveedor no devolvió una identidad válida.');
    }

    datos = { ...datos, correo };
    let usuario = await buscarPorProveedor(
        proveedor,
        datos.proveedorId
    );

    if (usuario) {
        if (usuario.activo === false) {
            const error = new Error('La cuenta está desactivada.');
            error.status = 403;
            throw error;
        }
        return usuario;
    }

    const existente = await buscarPorCorreo(datos.correo);

    if (existente) {
        if (existente.activo === false) {
            const error = new Error('La cuenta está desactivada.');
            error.status = 403;
            throw error;
        }
        usuario = await vincularProveedorPorCorreo({
            correo: datos.correo,
            proveedor,
            proveedorId: datos.proveedorId
        });

        if (!usuario) {
            throw new Error('No se pudo vincular la cuenta.');
        }

        return usuario;
    }

    return await crearUsuarioOAuth({
        ...datos,
        proveedor
    });
}

// INICIAR EL PROCESO OAUTH
async function iniciarOAuth(proveedor, req, res) {
    try {
        const redirectUri = obtenerDestinoOAuth(req.query.redirect_uri);

        if (!redirectUri) {
            return res.status(400).json({
                error: 'La URL de retorno no está permitida.',
                detalles: ['Configure APP_REDIRECT_URIS con los destinos válidos.']
            });
        }

        const estado = randomBytes(32).toString('hex');
        const estadoHash = generarHash(estado);
        const expiracion = new Date(Date.now() + 10 * 60 * 1000);

        await guardarEstadoOAuth(
            proveedor,
            estadoHash,
            expiracion,
            req.query.redirect_uri === undefined ? null : redirectUri
        );

        const url = estrategiasOAuth[proveedor].url(estado);

        return res.redirect(url);

    } catch (error) {
        console.error(`Inicio OAuth ${proveedor}:`, error.message);

        return res.status(500).json({
            error: `No se pudo iniciar la autenticación con ${proveedor}.`,
            detalles: []
        });
    }
}

export async function iniciarGoogle(req, res) {
    return iniciarOAuth('google', req, res);
}

export async function iniciarFacebook(req, res) {
    return iniciarOAuth('facebook', req, res);
}

// PROCESAR EL CALLBACK DE GOOGLE O FACEBOOK
function redirigirErrorOAuth(res, redirectUri, error) {
    const destino = new URL(redirectUri);
    destino.searchParams.set('error', error);
    return res.redirect(destino.toString());
}

async function callbackOAuth(proveedor, req, res) {
    let redirectUri = null;

    try {
        const { code, state, error: errorProveedor } = req.query;

        if (typeof state !== 'string' || !state) {
            return res.status(400).json({
                error: 'Estado OAuth faltante o inválido.',
                detalles: []
            });
        }

        const estadoValido = await consumirEstadoOAuth(
            proveedor,
            generarHash(state)
        );

        if (!estadoValido) {
            return res.status(400).json({
                error: 'El estado OAuth es inválido, expiró o ya fue utilizado.',
                detalles: []
            });
        }

        redirectUri = estadoValido.redirect_uri;

        if (errorProveedor) {
            if (redirectUri) {
                return redirigirErrorOAuth(res, redirectUri, 'cancelled');
            }

            return res.status(400).json({
                error: 'El proveedor rechazó la autenticación.',
                detalles: []
            });
        }

        if (typeof code !== 'string' || !code) {
            return res.status(400).json({
                error: 'El proveedor no devolvió un código de autorización.',
                detalles: []
            });
        }

        const datos = await estrategiasOAuth[proveedor].intercambiar(code);

        const usuario = await procesarOAuth(datos, proveedor);

        // Código temporal de un solo uso; el JWT se entrega después.
        const codigo = randomBytes(32).toString('hex');
        const codigoHash = generarHash(codigo);
        const expiracion = new Date(Date.now() + 5 * 60 * 1000);

        await guardarCodigoOAuth(usuario.id, codigoHash, expiracion);

        const destino = redirectUri || obtenerDestinoOAuth(undefined);
        const urlDestino = new URL(destino);
        urlDestino.searchParams.set('code', codigo);
        return res.redirect(urlDestino.toString());

    } catch (error) {
        console.error(`Callback OAuth ${proveedor}:`, error.message);

        if (redirectUri) {
            return redirigirErrorOAuth(res, redirectUri, 'oauth_failed');
        }

        return res.status(error.status || 502).json({
            error: error.status ? error.message : 'No se pudo completar la autenticación.',
            detalles: []
        });
    }
}

export async function callbackGoogle(req, res) {
    return callbackOAuth('google', req, res);
}

export async function callbackFacebook(req, res) {
    return callbackOAuth('facebook', req, res);
}

// DESTINO POR DEFECTO PARA MOSTRAR EL CÓDIGO TEMPORAL DE OAUTH
export async function resultadoOAuth(req, res) {
    const codigo = req.query.code;

    if (typeof codigo !== 'string' || !codigo) {
        return res.status(400).json({
            error: 'No se recibió el código temporal de autorización.',
            detalles: []
        });
    }

    return res.status(200).json({
        mensaje: 'Autorización completada. Envía este código a POST /api/auth/oauth/token.',
        codigo
    });
}

// INTERCAMBIAR EL CÓDIGO TEMPORAL POR UN JWT
export async function intercambiarCodigoOAuth(req, res) {
    try {
        const codigo = req.body.codigo;

        if (typeof codigo !== 'string' || !codigo) {
            return res.status(400).json({
                error: 'El código temporal es obligatorio.',
                detalles: []
            });
        }

        const resultado = await consumirCodigoOAuth(
            generarHash(codigo)
        );

        if (!resultado) {
            return res.status(401).json({
                error: 'El código es inválido, expiró o ya fue utilizado.',
                detalles: []
            });
        }

        const usuario = await buscarPorId(resultado.usuario_id);

        if (!usuario) {
            return res.status(404).json({
                error: 'No se encontró el usuario asociado al código.',
                detalles: []
            });
        }

        return res.status(200).json({
            mensaje: 'Autenticación OAuth exitosa.',
            token: generarJWT(usuario),
            usuario
        });

    } catch (error) {
        console.error('Intercambio OAuth:', error.message);

        return res.status(500).json({
            error: 'No se pudo intercambiar el código de autorización.',
            detalles: []
        });
    }
}

// CONSULTAR PERFIL DEL USUARIO AUTENTICADO
export async function obtenerPerfil(req, res) {
    try {
        const usuario = await buscarPorId(req.usuario.id);

        if (!usuario) {
            return res.status(404).json({
                error: 'Usuario no encontrado.',
                detalles: []
            });
        }

        return res.status(200).json({ usuario });

    } catch (error) {
        console.error('Perfil:', error.message);

        return res.status(500).json({
            error: 'No se pudo consultar el perfil.',
            detalles: []
        });
    }
}

export async function listarCuentas(req, res) {
    try {
        const usuarios = await listarUsuarios();
        return res.status(200).json({ usuarios });
    } catch (error) {
        console.error('Listado de cuentas:', error.message);
        return res.status(500).json({
            error: 'No se pudieron consultar las cuentas.',
            detalles: []
        });
    }
}

export async function modificarCuenta(req, res) {
    const nombre = req.body?.nombre;
    if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 100) {
        return res.status(400).json({
            error: 'El nombre es obligatorio y debe tener hasta 100 caracteres.',
            detalles: []
        });
    }
    if (!/^[1-9]\d*$/.test(String(req.params.id))) {
        return res.status(400).json({
            error: 'El ID de cuenta debe ser un entero positivo.',
            detalles: []
        });
    }

    try {
        const usuario = await actualizarNombreUsuario(req.params.id, nombre);
        if (!usuario) {
            return res.status(404).json({
                error: 'Cuenta no encontrada o desactivada.',
                detalles: []
            });
        }
        return res.status(200).json({
            mensaje: 'Cuenta actualizada correctamente.',
            usuario
        });
    } catch (error) {
        console.error('Actualización de cuenta:', error.message);
        return res.status(500).json({
            error: 'No se pudo actualizar la cuenta.',
            detalles: []
        });
    }
}

export async function desactivarCuenta(req, res) {
    if (!/^[1-9]\d*$/.test(String(req.params.id))) {
        return res.status(400).json({
            error: 'El ID de cuenta debe ser un entero positivo.',
            detalles: []
        });
    }
    if (String(req.params.id) === String(req.usuario.id)) {
        return res.status(409).json({
            error: 'No puedes desactivar tu propia cuenta de administrador.',
            detalles: []
        });
    }

    try {
        const usuario = await desactivarUsuario(req.params.id);
        if (!usuario) {
            return res.status(404).json({
                error: 'Cuenta no encontrada o ya desactivada.',
                detalles: []
            });
        }
        return res.status(200).json({
            mensaje: 'Acceso desactivado; los datos de la persona se conservaron.',
            usuario
        });
    } catch (error) {
        console.error('Desactivación de cuenta:', error.message);
        return res.status(500).json({
            error: 'No se pudo desactivar la cuenta.',
            detalles: []
        });
    }
}

export async function reactivarCuenta(req, res) {
    if (!/^[1-9]\d*$/.test(String(req.params.id))) {
        return res.status(400).json({
            error: 'El ID de cuenta debe ser un entero positivo.',
            detalles: []
        });
    }

    try {
        const usuario = await reactivarUsuario(req.params.id);
        if (!usuario) {
            return res.status(404).json({
                error: 'Cuenta no encontrada o ya activa.',
                detalles: []
            });
        }
        return res.status(200).json({
            mensaje: 'Acceso activado correctamente.',
            usuario
        });
    } catch (error) {
        console.error('Reactivación de cuenta:', error.message);
        return res.status(500).json({
            error: 'No se pudo activar la cuenta.',
            detalles: []
        });
    }
}
