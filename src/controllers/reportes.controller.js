import { reportesRepository } from '../repositories/reportes.repository.js';
import { generarReportePDF, obtenerFechaArchivo } from '../services/pdf.service.js';

const obtenerCorreo = (usuario = {}) =>
    usuario.correo || usuario.email || usuario.preferred_username || usuario.upn;

export const consultarUsuarios = async (req, res) => {
    const personas = await reportesRepository.obtenerPersonas(req.headers.authorization);

    res.json({
        mensaje: 'Información obtenida correctamente desde gestión.',
        total: personas.length,
        personas
    });
};

export const descargarReportePersonas = async (req, res) => {
    const personas = await reportesRepository.obtenerPersonas(req.headers.authorization);
    const archivo = await generarReportePDF(personas, obtenerCorreo(req.usuario));
    const nombreArchivo = `reporte_personas_${obtenerFechaArchivo()}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);
    res.send(archivo);
};

export const descargarReporteUsuarios = descargarReportePersonas;
