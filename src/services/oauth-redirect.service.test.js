import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { obtenerDestinoOAuth } from './oauth-redirect.service.js';

const valoresOriginales = {
    APP_REDIRECT_URIS: process.env.APP_REDIRECT_URIS,
    APP_REDIRECT_URL: process.env.APP_REDIRECT_URL,
    API_URL: process.env.API_URL
};

afterEach(() => {
    for (const [clave, valor] of Object.entries(valoresOriginales)) {
        if (valor === undefined) {
            delete process.env[clave];
        } else {
            process.env[clave] = valor;
        }
    }
});

test('acepta solo destinos exactos de la lista permitida', () => {
    process.env.APP_REDIRECT_URIS =
        'http://localhost:8082/oauth-callback, misproductos://oauth-callback';

    assert.equal(
        obtenerDestinoOAuth('http://localhost:8082/oauth-callback'),
        'http://localhost:8082/oauth-callback'
    );
    assert.equal(
        obtenerDestinoOAuth('misproductos://oauth-callback'),
        'misproductos://oauth-callback'
    );
    assert.equal(
        obtenerDestinoOAuth('https://sitio-ajeno.example/callback'),
        null
    );
});

test('rechaza esquemas no seguros aunque estén en la lista', () => {
    process.env.APP_REDIRECT_URIS = 'javascript:alert(1)';

    assert.equal(obtenerDestinoOAuth('javascript:alert(1)'), null);
});

test('conserva el destino predeterminado para clientes existentes', () => {
    process.env.APP_REDIRECT_URL = '';
    process.env.API_URL = 'https://auth.example/';

    assert.equal(
        obtenerDestinoOAuth(undefined),
        'https://auth.example/api/auth/oauth/resultado'
    );
});
