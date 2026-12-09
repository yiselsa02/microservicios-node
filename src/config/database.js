
import postgres from 'postgres';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Cargar las variables del archivo .env
const rutaEnv = [
    resolve(process.cwd(), '.env'),
    resolve(process.cwd(), 'srv-autenticacion', '.env')
].find(existsSync);

if (rutaEnv && typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(rutaEnv);
}

// Obtener la URL de conexión
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
    throw new Error('No se encontró DATABASE_URL en el archivo .env');
}

// Crear la conexión con PostgreSQL
const sql = postgres(DATABASE_URL, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10
});

export default sql;
