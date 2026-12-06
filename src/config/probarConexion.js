import sql from './database.js';

try {
    // Consultar los esquemas de nuestra base de datos
    const esquemas = await sql`
        SELECT schema_name
        FROM information_schema.schemata
        WHERE schema_name IN (
            'personal_management',
            'authentication'
        )
        ORDER BY schema_name
    `;

    console.log('Conexión con Supabase exitosa.');
    console.table(esquemas);

} catch (error) {
    console.error('Error al conectar con Supabase:', error.message);
    process.exitCode = 1;

} finally {
    // Cerrar la conexión
    await sql.end();
}