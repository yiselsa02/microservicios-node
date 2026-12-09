import test from 'node:test';
import assert from 'node:assert/strict';
import { generarReportePDF } from './pdf.service.js';

test('genera un PDF legible para personas activas con relaciones', async () => {
    const pdf = await generarReportePDF([{
        nombres: 'Ana',
        apellidos: 'Pérez',
        fecha_nacimiento: '1990-01-01',
        edad: 36,
        ciudad: 'Bogotá',
        estado: 1,
        telefonos: [{ numero: '3001234567', tipo: 'Celular', activo: true }],
        perfiles_sociales: [{
            red_social: 'LinkedIn',
            url_perfil: 'https://example.com/ana'
        }]
    }], 'ana@example.com');

    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    assert.ok(pdf.length > 1000);
    assert.match(pdf.toString('latin1'), /%%EOF/);
});

test('genera un PDF cuando no hay personas activas', async () => {
    const pdf = await generarReportePDF([{
        nombres: 'Inactiva',
        apellidos: 'Prueba',
        fecha_nacimiento: '1990-01-01',
        edad: 36,
        ciudad: 'Cali',
        estado: 0,
        telefonos: [],
        perfiles_sociales: []
    }], 'solicitante@example.com');

    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    assert.ok(pdf.length > 500);
});

test('página cada persona en documentos extensos', async () => {
    const personas = Array.from({ length: 60 }, (_, indice) => ({
        nombres: `Persona ${indice}`,
        apellidos: 'Nombre largo de comprobación',
        fecha_nacimiento: '1990-01-01',
        edad: 36,
        ciudad: 'Bogotá',
        estado: 1,
        telefonos: [],
        perfiles_sociales: []
    }));
    const pdf = await generarReportePDF(personas, 'prueba@example.com');
    const conteo = Number(pdf.toString('latin1').match(/\/Count\s+(\d+)/)?.[1] || 0);

    assert.ok(conteo > 1);
});
