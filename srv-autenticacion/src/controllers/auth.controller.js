import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';

import {
    buscarPorCorreo,
    buscarPorId,
    buscarPorProveedor,
    crearUsuario,
    guardarTokenVerificacion,
    verificarCorreo,
    crearUsuarioOAuth
} from '../repositories/usuario.repository.js';

import {
    validarRegistro,
    validarLogin
} from '../validators/auth.validator.js';

import { enviarCorreoVerificacion } from '../services/email.service.js';
import {
    verificarGoogle,
    verificarFacebook
} from '../services/oauth.service.js';

function generarJWT(usuario) {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET no está configurada.');
    }

    return jwt.sign(
        { id: usuario.id, correo: usuario.correo },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
    );
}

async function procesarOAuth(datos, proveedor) {
    let usuario = await buscarPorProveedor(
        proveedor,
        datos.proveedorId
    );

    if (!usuario) {
        const existente = await buscarPorCorreo(datos.correo);

        if (existente) {
            // No vinculamos automáticamente cuentas existentes.
            throw new Error(
                'Ya existe una cuenta con ese correo. Inicia sesión con ella.'
            );
        }

        usuario = await crearUsuarioOAuth({
            ...datos,
            proveedor
        });
    }

    return {
        usuario,
        token: generarJWT(usuario)
    };
}

export async function registrar(req, res) {
    try {
        const errores = validarRegistro(req.body);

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
                error: 'El correo ya está registrado.'
            });
        }

        const contrasena = await bcrypt.hash(req.body.contrasena, 12);

        const usuario = await crearUsuario({
            nombre,
            correo,
            contrasena
        });

        const token = randomBytes(32).toString('hex');
        const expiracion = new Date(Date.now() + 86400000);

        await guardarTokenVerificacion(usuario.id, token, expiracion);

        const baseUrl = (
            process.env.API_URL || 'http://localhost:3001'
        ).replace(/\/$/, '');

        await enviarCorreoVerificacion({
            nombre,
            correo,
            enlace: `${baseUrl}/api/auth/verificar-correo?token=${token}`
        });

        return res.status(201).json({
            mensaje: 'Registro exitoso. Revisa tu correo para verificar la cuenta.',
            usuario
        });

    } catch (error) {
        console.error('Registro:', error.message);

        return res.status(500).json({
            error: 'No se pudo completar el registro. Revisa la configuración del correo.'
        });
    }
}

export async function iniciarSesion(req, res) {
    try {
        const errores = validarLogin(req.body);

        if (errores.length) {
            return res.status(400).json({
                error: 'Datos incorrectos.',
                detalles: errores
            });
        }

        const correo = req.body.correo.trim().toLowerCase();
        const usuario = await buscarPorCorreo(correo);

        if (
            !usuario ||
            !usuario.contrasena ||
            !(await bcrypt.compare(req.body.contrasena, usuario.contrasena))
        ) {
            return res.status(401).json({
                error: 'Correo o contraseña incorrectos.'
            });
        }

        if (!usuario.correo_verificado) {
            return res.status(403).json({
                error: 'Debes verificar tu correo antes de iniciar sesión.'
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
            error: 'Error interno al iniciar sesión.'
        });
    }
}

export async function confirmarCorreo(req, res) {
    try {
        const token = req.query.token;

        if (!token) {
            return res.status(400).json({
                error: 'Falta el token de verificación.'
            });
        }

        const usuario = await verificarCorreo(token);

        if (!usuario) {
            return res.status(400).json({
                error: 'Token inválido o expirado.'
            });
        }

        return res.status(200).json({
            mensaje: 'Correo verificado correctamente.',
            usuario
        });

    } catch (error) {
        console.error('Verificación:', error.message);

        return res.status(500).json({
            error: 'No se pudo verificar el correo.'
        });
    }
}

export async function loginGoogle(req, res) {
    try {
        if (!req.body.idToken) {
            return res.status(400).json({
                error: 'Se requiere idToken.'
            });
        }

        const datos = await verificarGoogle(req.body.idToken);
        const resultado = await procesarOAuth(datos, 'google');

        return res.status(200).json({
            mensaje: 'Autenticación con Google exitosa.',
            ...resultado
        });

    } catch (error) {
        console.error('Google:', error.message);

        return res.status(401).json({
            error: error.message
        });
    }
}

export async function loginFacebook(req, res) {
    try {
        if (!req.body.accessToken) {
            return res.status(400).json({
                error: 'Se requiere accessToken.'
            });
        }

        const datos = await verificarFacebook(req.body.accessToken);
        const resultado = await procesarOAuth(datos, 'facebook');

        return res.status(200).json({
            mensaje: 'Autenticación con Facebook exitosa.',
            ...resultado
        });

    } catch (error) {
        console.error('Facebook:', error.message);

        return res.status(401).json({
            error: error.message
        });
    }
}

export async function obtenerPerfil(req, res) {
    try {
        const usuario = await buscarPorId(req.usuario.id);

        if (!usuario) {
            return res.status(404).json({
                error: 'Usuario no encontrado.'
            });
        }

        return res.status(200).json({ usuario });

    } catch (error) {
        console.error('Perfil:', error.message);

        return res.status(500).json({
            error: 'No se pudo consultar el perfil.'
        });
    }
}
