import test from 'node:test';
import assert from 'node:assert/strict';
import { Persona, Telefono, PerfilSocial } from './domain.model.js';

test('Persona valida sus campos privados y serializa relaciones', () => {
    const persona = new Persona({
        id: 1,
        nombres: 'Ana',
        apellidos: 'Pérez',
        fecha_nacimiento: '1990-01-01',
        edad: 36,
        ciudad: 'Bogotá',
        estado: 1,
        telefonos: [],
        perfiles_sociales: []
    });

    assert.equal(persona.toJSON().nombres, 'Ana');
    assert.throws(() => { persona.ciudad = ''; }, /ciudad/);
    assert.throws(() => { persona.estado = 2; }, /estado/);
});

test('Telefono y PerfilSocial rechazan valores que violan el dominio', () => {
    assert.throws(() => new Telefono({
        id: 1, usuario_id: 1, numero: '123', tipo: 'Celular', activo: true
    }), /teléfono/);

    assert.throws(() => new PerfilSocial({
        usuario_id: 1,
        red_social_id: 1,
        url_perfil: 'javascript:alert(1)'
    }), /HTTP o HTTPS/);
});

test('Persona rechaza fechas de nacimiento futuras', () => {
    assert.throws(() => new Persona({
        id: 1,
        nombres: 'Ana',
        apellidos: 'Pérez',
        fecha_nacimiento: '2999-01-01',
        edad: 0,
        ciudad: 'Bogotá',
        estado: 1
    }), /no puede ser futura/);
});
