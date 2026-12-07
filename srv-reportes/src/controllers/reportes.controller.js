import { obtenerUsuariosGestion } from '../services/gestion.service.js';
import { generarReportePDF } from '../services/pdf.service.js';

export const consultarUsuarios = async (req, res) => {
    const usuarios = await obtenerUsuariosGestion(
        req.headers.authorization
    );

    res.json({
        mensaje: 'Información obtenida correctamente desde gestión.',
        total: usuarios.length,
        usuarios
    });
};

export const descargarReporteUsuarios = async (req, res) => {
    const usuarios = await obtenerUsuariosGestion(
        req.headers.authorization
    );

    const archivo = await generarReportePDF(usuarios);

    res.setHeader('Content-Type', 'application/pdf');

    res.setHeader(
        'Content-Disposition',
        'attachment; filename="reporte-usuarios.pdf"'
    );

    res.send(archivo);
};
