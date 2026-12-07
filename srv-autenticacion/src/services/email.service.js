export async function enviarCorreoVerificacion(datos) {
    const {
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        EMAILJS_PUBLIC_KEY,
        EMAILJS_PRIVATE_KEY
    } = process.env;

    if (
        !EMAILJS_SERVICE_ID ||
        !EMAILJS_TEMPLATE_ID ||
        !EMAILJS_PUBLIC_KEY ||
        !EMAILJS_PRIVATE_KEY
    ) {
        throw new Error('Faltan las credenciales de EmailJS.');
    }

    const respuesta = await fetch(
        'https://api.emailjs.com/api/v1.0/email/send',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                service_id: EMAILJS_SERVICE_ID,
                template_id: EMAILJS_TEMPLATE_ID,
                user_id: EMAILJS_PUBLIC_KEY,
                accessToken: EMAILJS_PRIVATE_KEY,
                template_params: {
                    to_email: datos.correo,
                    to_name: datos.nombre,
                    verification_url: datos.enlace
                }
            })
        }
    );

    if (!respuesta.ok) {
        const detalle = await respuesta.text();
        throw new Error(`Error de EmailJS: ${detalle}`);
    }

    return true;
}
