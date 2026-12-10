function destinoPredeterminado() {
    const baseUrl = (process.env.API_URL || 'http://localhost:3001')
        .replace(/\/$/, '');

    return process.env.APP_REDIRECT_URL?.trim() ||
        `${baseUrl}/api/auth/oauth/resultado`;
}

export function obtenerDestinoOAuth(redirectUri) {
    if (redirectUri === undefined) {
        return destinoPredeterminado();
    }

    if (typeof redirectUri !== 'string' || !redirectUri.trim()) {
        return null;
    }

    const destino = redirectUri.trim();
    const permitidos = (process.env.APP_REDIRECT_URIS || '')
        .split(',')
        .map((uri) => uri.trim())
        .filter(Boolean);

    if (!permitidos.includes(destino)) {
        return null;
    }

    let url;
    try {
        url = new URL(destino);
    } catch {
        return null;
    }

    const esHttps = url.protocol === 'https:';
    const esLocalhost = url.protocol === 'http:' &&
        ['localhost', '127.0.0.1'].includes(url.hostname);
    const esAppNativa = url.protocol === 'misproductos:';

    return esHttps || esLocalhost || esAppNativa ? destino : null;
}
