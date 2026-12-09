
import sql from './database.js';

try {
    const resultado = await sql`
        SELECT *
        FROM authentication.usuario
        LIMIT 0
    `;

    console.log('Conexión con Supabase exitosa.');
    console.log('Acceso al esquema authentication correcto.');

} catch (error) {
    console.error('Error:', error.message);

} finally {
    await sql.end();
}
