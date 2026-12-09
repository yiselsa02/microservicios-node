import PDFDocument from 'pdfkit';

const MARGEN = 48;
const ESPACIO_PIE = 54;
const FORMATO_FECHA = new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    dateStyle: 'short'
});
const FORMATO_FECHA_HORA = new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    dateStyle: 'long',
    timeStyle: 'short'
});

const primerValor = (objeto, claves) => {
    for (const clave of claves) {
        if (objeto?.[clave] !== undefined && objeto[clave] !== null && objeto[clave] !== '') {
            return objeto[clave];
        }
    }

    return undefined;
};

const texto = (valor, ausente = 'No registrado') => {
    if (valor === undefined || valor === null || valor === '') {
        return ausente;
    }
    if (typeof valor === 'boolean') {
        return valor ? 'Sí' : 'No';
    }
    if (valor instanceof Date) {
        return FORMATO_FECHA.format(valor);
    }
    if (typeof valor === 'object') {
        return JSON.stringify(valor);
    }
    return String(valor);
};

const obtenerNombre = (persona) => {
    const nombreCompleto = primerValor(persona, [
        'nombreCompleto', 'nombre_completo', 'fullName', 'name'
    ]);
    if (nombreCompleto) {
        return texto(nombreCompleto);
    }

    const nombres = primerValor(persona, ['nombres', 'nombre', 'firstName', 'first_name']);
    const apellidos = primerValor(persona, ['apellidos', 'apellido', 'lastName', 'last_name']);
    return [nombres, apellidos].filter(Boolean).map(String).join(' ') || 'Nombre no registrado';
};

const obtenerEdad = (persona, nacimiento) => {
    const edad = primerValor(persona, ['edad', 'age']);
    if (edad !== undefined) {
        return texto(edad);
    }
    if (!nacimiento) {
        return 'No registrada';
    }

    const fecha = new Date(nacimiento);
    if (Number.isNaN(fecha.getTime())) {
        return 'No calculable';
    }

    const hoy = new Date();
    let edadCalculada = hoy.getFullYear() - fecha.getFullYear();
    if (
        hoy.getMonth() < fecha.getMonth()
        || (hoy.getMonth() === fecha.getMonth() && hoy.getDate() < fecha.getDate())
    ) {
        edadCalculada -= 1;
    }
    return edadCalculada >= 0 ? `${edadCalculada} años` : 'No calculable';
};

const estaActivo = (persona) => {
    const valor = primerValor(persona, ['activo', 'active', 'estado', 'status']);
    if (typeof valor === 'boolean') {
        return valor;
    }
    if (typeof valor === 'number') {
        return valor === 1;
    }
    return ['activo', 'active', 'true', '1', 'habilitado']
        .includes(String(valor ?? '').toLowerCase());
};

const comoLista = (valor) => {
    if (Array.isArray(valor)) {
        return valor;
    }
    return valor === undefined || valor === null || valor === '' ? [] : [valor];
};

const FORMATO_CAMPOS = {
    id: 'ID',
    identificacion: 'Identificación',
    numeroDocumento: 'Número de documento',
    numero_documento: 'Número de documento',
    tipoDocumento: 'Tipo de documento',
    tipo_documento: 'Tipo de documento',
    correo: 'Correo',
    email: 'Correo',
    genero: 'Género',
    sexo: 'Sexo',
    direccion: 'Dirección',
    estado: 'Estado',
    activo: 'Activo'
};

const CAMPOS_REPRESENTADOS = new Set([
    'id', 'identificacion', 'numeroDocumento', 'numero_documento',
    'tipoDocumento', 'tipo_documento', 'correo', 'email', 'genero', 'sexo',
    'direccion', 'estado', 'activo', 'nombres', 'nombre', 'firstName',
    'first_name', 'apellidos', 'apellido', 'lastName', 'last_name',
    'nombreCompleto', 'nombre_completo', 'fullName', 'name', 'fechaNacimiento',
    'fecha_nacimiento', 'nacimiento', 'birthDate', 'dateOfBirth', 'edad', 'age',
    'ciudad', 'city', 'telefonos', 'telefono', 'phones', 'phone',
    'perfiles', 'redes', 'redesSociales', 'redes_sociales', 'socialNetworks',
    'perfiles_sociales', 'profiles', 'profile'
]);

const obtenerTelefonos = (persona) =>
    comoLista(primerValor(persona, ['telefonos', 'telefono', 'phones', 'phone']));

const obtenerPerfiles = (persona) =>
    comoLista(primerValor(persona, [
        'perfiles', 'redes', 'redesSociales', 'redes_sociales', 'socialNetworks',
        'perfiles_sociales', 'profiles', 'profile'
    ]));

export class PdfGeneratorFactory {
    static create() {
        return new PDFDocument({
            size: 'A4',
            margins: { top: MARGEN, right: MARGEN, bottom: ESPACIO_PIE, left: MARGEN },
            bufferPages: true
        });
    }
}

const generarContenido = (documento, personas, correoSolicitante) => {
    const personasActivas = personas.filter(estaActivo);
    const ancho = documento.page.width - MARGEN * 2;
    const limiteInferior = () => documento.page.height - ESPACIO_PIE;
    const nuevaPaginaSiNoCabe = (alto) => {
        if (documento.y + alto > limiteInferior()) {
            documento.addPage();
        }
    };

    const linea = (contenido, opciones = {}) => {
        const fontSize = opciones.fontSize || 10;
        const font = opciones.bold ? 'Helvetica-Bold' : 'Helvetica';
        const lineGap = opciones.lineGap ?? 2;
        const alto = documento.heightOfString(contenido, {
            width: ancho,
            font,
            fontSize,
            lineGap
        });
        nuevaPaginaSiNoCabe(alto);
        documento.font(font).fontSize(fontSize).fillColor(opciones.color || '#202124');
        documento.text(contenido, MARGEN, documento.y, {
            width: ancho,
            lineGap
        });
        if (opciones.spaceAfter) {
            documento.moveDown(opciones.spaceAfter);
        }
    };

    const seccion = (titulo) => {
        linea(titulo, { bold: true, fontSize: 11, color: '#17365D', spaceAfter: 0.3 });
    };

    linea('REPORTE DE PERSONAS', { bold: true, fontSize: 19, color: '#17365D' });
    linea(`Fecha y hora de generación: ${FORMATO_FECHA_HORA.format(new Date())}`);
    linea(`Correo del solicitante: ${texto(correoSolicitante, 'No disponible')}`);
    linea(`Total de personas activas: ${personasActivas.length}`);
    documento.moveDown(0.7);

    if (personasActivas.length === 0) {
        linea('Sin registros', { bold: true, fontSize: 12 });
        return;
    }

    personasActivas.forEach((persona, indice) => {
        if (indice > 0) {
            documento.moveDown(0.7);
        }
        seccion(`${indice + 1}. ${obtenerNombre(persona)}`);

        const nacimiento = primerValor(persona, [
            'fechaNacimiento', 'fecha_nacimiento', 'nacimiento', 'birthDate', 'dateOfBirth'
        ]);
        const ciudad = primerValor(persona, ['ciudad', 'city']);
        linea(`Nacimiento: ${texto(nacimiento)}`);
        linea(`Edad: ${obtenerEdad(persona, nacimiento)}`);
        linea(`Ciudad: ${texto(ciudad)}`);

        const campos = Object.entries(persona || {})
            .filter(([clave, valor]) => !CAMPOS_REPRESENTADOS.has(clave)
                && (valor === null || ['string', 'number', 'boolean'].includes(typeof valor)))
            .map(([clave, valor]) => `${clave}: ${texto(valor)}`);
        for (const campo of campos) {
            linea(campo);
        }

        const datosContacto = Object.entries(persona || {})
            .filter(([clave]) => ['id', 'identificacion', 'numeroDocumento', 'numero_documento',
                'tipoDocumento', 'tipo_documento', 'correo', 'email', 'genero', 'sexo',
                'direccion', 'estado', 'activo'].includes(clave));
        if (datosContacto.length > 0) {
            seccion('Datos adicionales');
            for (const [clave, valor] of datosContacto) {
                linea(`${FORMATO_CAMPOS[clave] || clave}: ${texto(valor)}`);
            }
        }

        seccion('Teléfonos');
        const telefonos = obtenerTelefonos(persona);
        if (telefonos.length === 0) {
            linea('Sin registros');
        } else {
            telefonos.forEach((telefono, numero) => {
                if (typeof telefono !== 'object' || telefono === null) {
                    linea(`${numero + 1}. Número: ${texto(telefono)} | Tipo: No registrado | Activo: No registrado`);
                    return;
                }
                linea(
                    `${numero + 1}. Número: ${texto(primerValor(telefono, ['numero', 'número', 'number', 'telefono', 'phone']))}`
                    + ` | Tipo: ${texto(primerValor(telefono, ['tipo', 'type']))}`
                    + ` | Activo: ${texto(primerValor(telefono, ['activo', 'active']))}`
                );
            });
        }

        seccion('Perfiles');
        const perfiles = obtenerPerfiles(persona);
        if (perfiles.length === 0) {
            linea('Sin registros');
        } else {
            perfiles.forEach((perfil, numero) => {
                if (typeof perfil !== 'object' || perfil === null) {
                    linea(`${numero + 1}. Red: No registrada | Perfil: ${texto(perfil)}`);
                    return;
                }
                linea(
                    `${numero + 1}. Red: ${texto(primerValor(perfil, ['red', 'redSocial', 'red_social', 'network', 'socialNetwork']))}`
                    + ` | Perfil: ${texto(primerValor(perfil, ['perfil', 'profile', 'url', 'url_perfil', 'usuario', 'username']))}`
                );
            });
        }
    });
};

export const generarReportePDF = (personas, correoSolicitante) =>
    new Promise((resolve, reject) => {
        const documento = PdfGeneratorFactory.create();
        const partes = [];

        documento.on('data', parte => partes.push(parte));
        documento.on('error', reject);
        documento.on('end', () => resolve(Buffer.concat(partes)));

        try {
            generarContenido(documento, personas, correoSolicitante);
            const rango = documento.bufferedPageRange();
            for (let pagina = rango.start; pagina < rango.start + rango.count; pagina += 1) {
                documento.switchToPage(pagina);
                const y = documento.page.height - 34;
                documento.save();
                documento.strokeColor('#B7B7B7')
                    .moveTo(MARGEN, y - 8)
                    .lineTo(documento.page.width - MARGEN, y - 8)
                    .stroke();
                documento.font('Helvetica').fontSize(9).fillColor('#555555')
                    .text(`Página ${pagina - rango.start + 1} de ${rango.count}`,
                        MARGEN, y, { width: documento.page.width - MARGEN * 2, align: 'center' });
                documento.restore();
            }
            documento.end();
        } catch (error) {
            reject(error);
        }
    });

export const obtenerFechaArchivo = (fecha = new Date()) => {
    const partes = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Bogota',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(fecha);
    const valores = Object.fromEntries(partes.map(({ type, value }) => [type, value]));
    return `${valores.year}-${valores.month}-${valores.day}`;
};
