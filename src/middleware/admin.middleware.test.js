import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { verificarAdministrador } from './admin.middleware.js';

const correoOriginal = process.env.ADMIN_EMAIL;

afterEach(() => {
    if (correoOriginal === undefined) {
        delete process.env.ADMIN_EMAIL;
    } else {
        process.env.ADMIN_EMAIL = correoOriginal;
    }
});

function respuestaFalsa() {
    return {
        statusCode: 200,
        body: null,
        status(codigo) {
            this.statusCode = codigo;
            return this;
        },
        json(cuerpo) {
            this.body = cuerpo;
            return this;
        }
    };
}

test('falla de forma cerrada si no se configura ADMIN_EMAIL', () => {
    delete process.env.ADMIN_EMAIL;
    const res = respuestaFalsa();
    let continuo = false;

    verificarAdministrador({ usuarioAutenticado: { correo: 'admin@example.com' } }, res, () => {
        continuo = true;
    });

    assert.equal(res.statusCode, 503);
    assert.equal(continuo, false);
});

test('rechaza cuentas que no son la administradora', () => {
    process.env.ADMIN_EMAIL = 'admin@example.com';
    const res = respuestaFalsa();
    let continuo = false;

    verificarAdministrador({ usuarioAutenticado: { correo: 'otra@example.com' } }, res, () => {
        continuo = true;
    });

    assert.equal(res.statusCode, 403);
    assert.equal(continuo, false);
});

test('acepta el correo administrador sin distinguir mayúsculas', () => {
    process.env.ADMIN_EMAIL = 'admin@example.com';
    let continuo = false;

    verificarAdministrador(
        { usuarioAutenticado: { correo: 'ADMIN@example.com' } },
        respuestaFalsa(),
        () => {
            continuo = true;
        }
    );

    assert.equal(continuo, true);
});
