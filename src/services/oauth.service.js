
function obtenerUrlCallback(proveedor) {
    const callbackConfigurado = proveedor === 'google'
        ? process.env.GOOGLE_CALLBACK_URL
        : process.env.FACEBOOK_CALLBACK_URL;
    if (callbackConfigurado?.trim()) return callbackConfigurado.trim();

    const baseUrl = (process.env.API_URL || 'http://localhost:3001')
        .replace(/\/$/, '');

    return `${baseUrl}/api/auth/${proveedor}/callback`;
}

// GENERAR URL DE AUTORIZACIÓN DE GOOGLE
export function obtenerUrlGoogle(estado) {
    if (!process.env.GOOGLE_CLIENT_ID) {
        throw new Error('Falta GOOGLE_CLIENT_ID.');
    }

    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');

    url.searchParams.set('client_id', process.env.GOOGLE_CLIENT_ID);
    url.searchParams.set('redirect_uri', obtenerUrlCallback('google'));
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', estado);
    url.searchParams.set('prompt', 'select_account');

    return url.toString();
}

// GENERAR URL DE AUTORIZACIÓN DE FACEBOOK
export function obtenerUrlFacebook(estado) {
    if (!process.env.FACEBOOK_APP_ID) {
        throw new Error('Falta FACEBOOK_APP_ID.');
    }

    const url = new URL('https://www.facebook.com/v22.0/dialog/oauth');

    url.searchParams.set('client_id', process.env.FACEBOOK_APP_ID);
    url.searchParams.set('redirect_uri', obtenerUrlCallback('facebook'));
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'email,public_profile');
    url.searchParams.set('state', estado);

    return url.toString();
}

// INTERCAMBIAR EL CÓDIGO DE GOOGLE POR LOS DATOS DEL USUARIO
export async function intercambiarCodigoGoogle(codigo) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        throw new Error('Faltan las credenciales de Google.');
    }

    const respuesta = await fetch(
        'https://oauth2.googleapis.com/token',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams({
                code: codigo,
                client_id: clientId,
                client_secret: clientSecret,
                redirect_uri: obtenerUrlCallback('google'),
                grant_type: 'authorization_code'
            })
        }
    );

    if (!respuesta.ok) {
        throw new Error('No se pudo intercambiar el código de Google.');
    }

    const tokens = await respuesta.json();

    if (!tokens.access_token) {
        throw new Error('Google no devolvió un token de acceso.');
    }

    const respuestaUsuario = await fetch(
        'https://www.googleapis.com/oauth2/v3/userinfo',
        {
            headers: {
                Authorization: `Bearer ${tokens.access_token}`
            }
        }
    );

    if (!respuestaUsuario.ok) {
        throw new Error('No se pudieron obtener los datos de Google.');
    }

    const usuario = await respuestaUsuario.json();

    if (!usuario.sub || !usuario.email || usuario.email_verified !== true) {
        throw new Error('La cuenta de Google no tiene un correo verificado.');
    }

    return {
        proveedorId: usuario.sub,
        nombre: usuario.name || usuario.email,
        correo: usuario.email.trim().toLowerCase()
    };
}

// INTERCAMBIAR EL CÓDIGO DE FACEBOOK POR LOS DATOS DEL USUARIO
export async function intercambiarCodigoFacebook(codigo) {
    const appId = process.env.FACEBOOK_APP_ID;
    const appSecret = process.env.FACEBOOK_APP_SECRET;

    if (!appId || !appSecret) {
        throw new Error('Faltan las credenciales de Facebook.');
    }

    const parametros = new URLSearchParams({
        client_id: appId,
        client_secret: appSecret,
        redirect_uri: obtenerUrlCallback('facebook'),
        code: codigo
    });

    const respuestaToken = await fetch(
        `https://graph.facebook.com/v22.0/oauth/access_token?${parametros}`
    );

    if (!respuestaToken.ok) {
        throw new Error('No se pudo intercambiar el código de Facebook.');
    }

    const tokens = await respuestaToken.json();

    if (!tokens.access_token) {
        throw new Error('Facebook no devolvió un token de acceso.');
    }

    const urlValidacion = new URL(
        'https://graph.facebook.com/debug_token'
    );

    urlValidacion.searchParams.set('input_token', tokens.access_token);
    urlValidacion.searchParams.set(
        'access_token',
        `${appId}|${appSecret}`
    );

    const respuestaValidacion = await fetch(urlValidacion);

    if (!respuestaValidacion.ok) {
        throw new Error('No se pudo validar el token de Facebook.');
    }

    const validacion = await respuestaValidacion.json();

    if (
        !validacion.data?.is_valid ||
        validacion.data.app_id !== appId
    ) {
        throw new Error('El token de Facebook no es válido.');
    }

    const respuestaUsuario = await fetch(
        'https://graph.facebook.com/v22.0/me?fields=id,name,email',
        {
            headers: {
                Authorization: `Bearer ${tokens.access_token}`
            }
        }
    );

    if (!respuestaUsuario.ok) {
        throw new Error('No se pudieron obtener los datos de Facebook.');
    }

    const usuario = await respuestaUsuario.json();

    if (!usuario.id || !usuario.email ||
        (validacion.data.user_id &&
            String(validacion.data.user_id) !== String(usuario.id))) {
        throw new Error('Facebook no proporcionó un correo electrónico.');
    }

    return {
        proveedorId: String(usuario.id),
        nombre: usuario.name || usuario.email,
        correo: usuario.email.trim().toLowerCase()
    };
}
