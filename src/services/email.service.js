import emailjs from '@emailjs/nodejs';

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

    await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
            to_email: datos.correo,
            to_name: datos.nombre,
            verification_url: datos.enlace,
            verification_code: datos.codigo
        },
        {
            publicKey: EMAILJS_PUBLIC_KEY,
            privateKey: EMAILJS_PRIVATE_KEY
        }
    );

    return true;
}
