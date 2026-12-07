export async function verificarGoogle(idToken) {
    if (!process.env.GOOGLE_CLIENT_ID) {
        throw new Error('Falta GOOGLE_CLIENT_ID.');
    }

    const url = new URL('https://oauth2.googleapis.com/tokeninfo');
    url.searchParams.set('id_token', idToken);

    const respuesta = await fetch(url);

    if (!respuesta.ok) {
        throw new Error('Token de Google inválido.');
    }

    const datos = await respuesta.json();

    if (
        datos.aud !== process.env.GOOGLE_CLIENT_ID ||
        datos.email_verified !== 'true'
    ) {
        throw new Error('No se pudo verificar la identidad de Google.');
    }

    return {
        proveedorId: datos.sub,
        nombre: datos.name,
        correo: datos.email
    };
}

export async function verificarFacebook(accessToken) {
    const appId = process.env.FACEBOOK_APP_ID;
    const appSecret = process.env.FACEBOOK_APP_SECRET;

    if (!appId || !appSecret) {
        throw new Error('Faltan las credenciales de Facebook.');
    }

    const url = new URL('https://graph.facebook.com/debug_token');
    url.searchParams.set('input_token', accessToken);
    url.searchParams.set('access_token', `${appId}|${appSecret}`);

    const respuesta = await fetch(url);

    if (!respuesta.ok) {
        throw new Error('No se pudo validar el token de Facebook.');
    }

    const resultado = await respuesta.json();
    const informacion = resultado.data;

    if (!informacion?.is_valid || informacion.app_id !== appId) {
        throw new Error('Token de Facebook inválido.');
    }

    const respuestaUsuario = await fetch(
        'https://graph.facebook.com/me?fields=id,name,email',
        {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }
    );

    if (!respuestaUsuario.ok) {
        throw new Error('No se pudo obtener el usuario de Facebook.');
    }

    const usuario = await respuestaUsuario.json();

    if (!usuario.email) {
        throw new Error('Facebook no proporcionó un correo.');
    }

    return {
        proveedorId: usuario.id,
        nombre: usuario.name,
        correo: usuario.email
    };
}
