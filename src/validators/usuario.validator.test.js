import test from 'node:test';
import assert from 'node:assert/strict';
import { validarUsuario, validarVinculo } from './usuario.validator.js';

const personaValida = {
    nombres: 'Yisel',
    apellidos: 'Salazar',
    fecha_nacimiento: '2000-01-01',
    ciudad: 'Quito'
};

test('la persona puede vincularse a una cuenta o crearse sin cuenta', () => {
    assert.deepEqual(validarUsuario(personaValida), []);
    assert.deepEqual(validarUsuario({
        ...personaValida,
        auth_usuario_id: '12'
    }), []);
});

test('rechaza un ID de cuenta vinculado que no sea positivo', () => {
    assert.ok(validarUsuario({
        ...personaValida,
        auth_usuario_id: '0'
    }).includes('El ID de cuenta debe ser un entero positivo.'));
});

test('el vínculo acepta una cuenta positiva o null para desvincular', () => {
    assert.deepEqual(validarVinculo({ auth_usuario_id: '12' }), []);
    assert.deepEqual(validarVinculo({ auth_usuario_id: null }), []);
});

test('el vínculo rechaza un ID inválido o ausente', () => {
    assert.ok(validarVinculo({ auth_usuario_id: 0 }).length > 0);
    assert.ok(validarVinculo({}).length > 0);
});
