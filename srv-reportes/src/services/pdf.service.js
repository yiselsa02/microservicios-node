import PDFDocument from 'pdfkit';

export const generarReportePDF = (usuarios) => {
    return new Promise((resolve, reject) => {
        const documento = new PDFDocument({
            size: 'A4',
            margin: 50
        });

        const partes = [];

        documento.on('data', parte => partes.push(parte));
        documento.on('end', () => resolve(Buffer.concat(partes)));
        documento.on('error', reject);

        documento
            .fontSize(20)
            .text('REPORTE DE USUARIOS', { align: 'center' });

        documento.moveDown();

        documento
            .fontSize(10)
            .text(`Fecha de generación: ${new Date().toLocaleString('es-CO')}`);

        documento.text(`Total de usuarios: ${usuarios.length}`);

        documento.moveDown();

        usuarios.forEach((usuario, indice) => {
            if (documento.y > 700) {
                documento.addPage();
            }

            documento
                .fontSize(12)
                .text(`${indice + 1}. ${usuario.nombres || ''} ${usuario.apellidos || ''}`);

            documento
                .fontSize(10)
                .text(`ID: ${usuario.id}`);

            documento.text(`Ciudad: ${usuario.ciudad || 'No registrada'}`);

            documento.text(`Estado: ${usuario.estado}`);

            documento.moveDown();
        });

        documento.end();
    });
};
