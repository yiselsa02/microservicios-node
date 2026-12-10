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

test('devuelve 503 descriptivo si falta GESTION_URL', async () => {
    const anterior = process.env.GESTION_URL;
    delete process.env.GESTION_URL;

    try {
        await assert.rejects(
            gestionHttpAdapter.obtenerPersonas('Bearer token-de-prueba'),
            (error) => {
                assert.equal(error.status, 503);
                assert.equal(error.message, 'El servicio de gestión no está configurado.');
                assert.deepEqual(error.detalles, [
                    'Configure GESTION_URL en las variables del servicio de reportes.'
                ]);
                return true;
            }
        );
    } finally {
        if (anterior === undefined) delete process.env.GESTION_URL;
        else process.env.GESTION_URL = anterior;
    }
});

test('rechaza una URL HTTP de gestión en producción con 503 descriptivo', async () => {
    const anterior = {
        url: process.env.GESTION_URL,
        entorno: process.env.NODE_ENV
    };

    try {
        process.env.NODE_ENV = 'production';
        process.env.GESTION_URL = 'http://gestion.example.com';

        await assert.rejects(
            gestionHttpAdapter.obtenerPersonas('Bearer token-de-prueba'),
            (error) => {
                assert.equal(error.status, 503);
                assert.deepEqual(error.detalles, [
                    'GESTION_URL debe usar HTTPS en producción.'
                ]);
                return true;
            }
        );
    } finally {
        if (anterior.url === undefined) delete process.env.GESTION_URL;
        else process.env.GESTION_URL = anterior.url;
        if (anterior.entorno === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = anterior.entorno;
    }
});

test('explica cuando gestión rechaza el token reenviado', async () => {
    const servidor = createServer((req, res) => {
        assert.equal(req.headers.authorization, 'Bearer token-de-prueba');
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Token inválido.' }));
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

        await assert.rejects(
            gestionHttpAdapter.obtenerPersonas('Bearer token-de-prueba'),
            (error) => {
                assert.equal(error.status, 502);
                assert.equal(error.message, 'Gestión rechazó el token reenviado.');
                assert.deepEqual(error.detalles, [
                    'Verifique que JWT_SECRET coincida en autenticación, gestión y reportes.'
                ]);
                return true;
            }
        );
    } finally {
        if (anterior.url === undefined) delete process.env.GESTION_URL;
        else process.env.GESTION_URL = anterior.url;
        if (anterior.entorno === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = anterior.entorno;
        servidor.close();
        await once(servidor, 'close');
    }
});
