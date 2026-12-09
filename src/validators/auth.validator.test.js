import test from 'node:test';
import assert from 'node:assert/strict';
import {
    validarCodigoVerificacion,
    validarLogin,
    validarRegistro
} from './auth.validator.js';

test('registro exige nombre, correo y contraseña fuerte', () => {
    assert.deepEqual(validarRegistro({
        nombre: 'Ada Lovelace',
        correo: 'ada@example.com',
        contrasena: 'Correcta!Clave9'
    }), []);
    assert.equal(validarRegistro({
        nombre: 'Ada',
        correo: 'ada@example.com',
        contrasena: 'debil'
    }).length, 1);
});

test('registro acepta el campo password del contrato de API', () => {
    assert.deepEqual(validarRegistro({
        nombre: 'Ana',
        correo: 'ana@example.com',
        password: 'Valida123!Fuerte'
    }), []);
});

test('login valida correo y contraseña sin aplicar reglas de alta', () => {
    assert.deepEqual(validarLogin({
        correo: 'ada@example.com',
        contrasena: 'cualquiera'
    }), []);
    assert.equal(validarLogin({ correo: 'no-es-correo' }).length, 2);
});

test('código de verificación requiere correo y ocho dígitos', () => {
    assert.deepEqual(validarCodigoVerificacion({
        correo: 'ada@example.com',
        codigo: '00123456'
    }), []);
    assert.equal(validarCodigoVerificacion({
        correo: 'ada@example.com',
        codigo: '123'
    }).length, 1);
});
