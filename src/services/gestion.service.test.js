import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { gestionHttpAdapter } from './gestion.service.js';

test('solicita relaciones completas y reenvía el JWT a gestión', async () => {
    const servidor = createServer((req, res) => {
        assert.equal(req.url, '/api/usuarios/reporte');
        assert.equal(req.headers.authorization, 'Bearer token-de-prueba');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify([{
            nombres: 'Ana',
            telefonos: [],
            perfiles_sociales: []
        }]));
    });
    servidor.listen(0, '127.0.0.1');
    await once(servidor, 'listening');

    const anterior = {
        url: process.env.GESTION_URL,
        entorno: process.env.NODE_ENV
    };

    try {
        process.env.NODE_ENV = 'test';
        process.env.GESTION_URL = `http://127.0.0.1:${servidor.address().port}`;
        const personas = await gestionHttpAdapter.obtenerPersonas('Bearer token-de-prueba');
        assert.equal(personas[0].nombres, 'Ana');
        assert.deepEqual(personas[0].perfiles_sociales, []);
    } finally {
        if (anterior.url === undefined) delete process.env.GESTION_URL;
        else process.env.GESTION_URL = anterior.url;
        if (anterior.entorno === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = anterior.entorno;
        servidor.close();
        await once(servidor, 'close');
    }
});
