import test from 'node:test';
import assert from 'node:assert/strict';
import { validarUsuario } from './usuario.validator.js';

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
