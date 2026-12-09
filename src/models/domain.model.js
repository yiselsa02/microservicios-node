const tiposTelefono = new Set(['Celular', 'Fijo', 'Trabajo', 'Otro']);

const validarId = (valor, campo) => {
    if (!/^[1-9]\d*$/.test(String(valor)) || Number(valor) > 2147483647) {
        throw new TypeError(`${campo} debe ser un entero positivo.`);
    }
    return valor;
};

const validarTexto = (valor, campo, maximo) => {
    if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > maximo) {
        throw new TypeError(`${campo} es obligatorio y no debe exceder ${maximo} caracteres.`);
    }
    return valor.trim();
};

export class Persona {
    #id;
    #nombres;
    #apellidos;
    #fechaNacimiento;
    #edad;
    #ciudad;
    #estado;
    #telefonos;
    #perfilesSociales;

    constructor(datos) {
        this.id = datos.id;
        this.nombres = datos.nombres;
        this.apellidos = datos.apellidos;
        this.fechaNacimiento = datos.fecha_nacimiento;
        this.edad = datos.edad;
        this.ciudad = datos.ciudad;
        this.estado = datos.estado;
        this.telefonos = datos.telefonos || [];
        this.perfilesSociales = datos.perfiles_sociales || [];
    }

    get id() { return this.#id; }
    set id(valor) { this.#id = validarId(valor, 'El ID'); }
    get nombres() { return this.#nombres; }
    set nombres(valor) { this.#nombres = validarTexto(valor, 'Los nombres', 100); }
    get apellidos() { return this.#apellidos; }
    set apellidos(valor) { this.#apellidos = validarTexto(valor, 'Los apellidos', 100); }
    get fechaNacimiento() { return this.#fechaNacimiento; }
    set fechaNacimiento(valor) {
        const fecha = valor instanceof Date
            ? valor.toISOString().slice(0, 10)
            : String(valor ?? '');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
            Number.isNaN(Date.parse(`${fecha}T00:00:00Z`)) ||
            new Date(`${fecha}T00:00:00Z`).toISOString().slice(0, 10) !== fecha) {
            throw new TypeError('La fecha de nacimiento no es válida.');
        }
        const hoy = new Date();
        const hoyUtc = Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate());
        if (Date.parse(`${fecha}T00:00:00Z`) > hoyUtc) {
            throw new TypeError('La fecha de nacimiento no puede ser futura.');
        }
        this.#fechaNacimiento = fecha;
    }
    get edad() { return this.#edad; }
    set edad(valor) {
        if (!Number.isInteger(Number(valor)) || Number(valor) < 0) {
            throw new TypeError('La edad calculada no es válida.');
        }
        this.#edad = Number(valor);
    }
    get ciudad() { return this.#ciudad; }
    set ciudad(valor) { this.#ciudad = validarTexto(valor, 'La ciudad', 100); }
    get estado() { return this.#estado; }
    set estado(valor) {
        if (![0, 1].includes(Number(valor))) {
            throw new TypeError('El estado debe ser 0 o 1.');
        }
        this.#estado = Number(valor);
    }
    get telefonos() { return this.#telefonos; }
    set telefonos(valor) {
        if (!Array.isArray(valor)) throw new TypeError('Los teléfonos deben ser una lista.');
        this.#telefonos = valor;
    }
    get perfilesSociales() { return this.#perfilesSociales; }
    set perfilesSociales(valor) {
        if (!Array.isArray(valor)) throw new TypeError('Los perfiles deben ser una lista.');
        this.#perfilesSociales = valor;
    }

    toJSON() {
        return {
            id: this.id,
            nombres: this.nombres,
            apellidos: this.apellidos,
            fecha_nacimiento: this.fechaNacimiento,
            edad: this.edad,
            ciudad: this.ciudad,
            estado: this.estado,
            telefonos: this.telefonos,
            perfiles_sociales: this.perfilesSociales
        };
    }
}

export class Telefono {
    #id;
    #usuarioId;
    #numero;
    #tipo;
    #activo;

    constructor(datos) {
        this.id = datos.id;
        this.usuarioId = datos.usuario_id;
        this.numero = datos.numero;
        this.tipo = datos.tipo;
        this.activo = datos.activo;
    }

    get id() { return this.#id; }
    set id(valor) { this.#id = validarId(valor, 'El ID'); }
    get usuarioId() { return this.#usuarioId; }
    set usuarioId(valor) { this.#usuarioId = validarId(valor, 'El ID de persona'); }
    get numero() { return this.#numero; }
    set numero(valor) {
        if (typeof valor !== 'string' || !/^\+?\d{7,15}$/.test(valor.trim())) {
            throw new TypeError('El teléfono debe tener de 7 a 15 dígitos.');
        }
        this.#numero = valor.trim();
    }
    get tipo() { return this.#tipo; }
    set tipo(valor) {
        if (!tiposTelefono.has(valor)) throw new TypeError('El tipo de teléfono no es válido.');
        this.#tipo = valor;
    }
    get activo() { return this.#activo; }
    set activo(valor) {
        if (typeof valor !== 'boolean') throw new TypeError('El estado del teléfono no es válido.');
        this.#activo = valor;
    }

    toJSON() {
        return { id: this.id, usuario_id: this.usuarioId, numero: this.numero, tipo: this.tipo, activo: this.activo };
    }
}

export class RedSocial {
    #id;
    #nombre;

    constructor(datos) {
        this.id = datos.id;
        this.nombre = datos.nombre;
    }

    get id() { return this.#id; }
    set id(valor) { this.#id = validarId(valor, 'El ID'); }
    get nombre() { return this.#nombre; }
    set nombre(valor) { this.#nombre = validarTexto(valor, 'El nombre de red', 50); }

    toJSON() { return { id: this.id, nombre: this.nombre }; }
}

export class PerfilSocial {
    #usuarioId;
    #redSocialId;
    #redSocial;
    #urlPerfil;

    constructor(datos) {
        this.usuarioId = datos.usuario_id;
        this.redSocialId = datos.red_social_id;
        this.redSocial = datos.red_social;
        this.urlPerfil = datos.url_perfil;
    }

    get usuarioId() { return this.#usuarioId; }
    set usuarioId(valor) { this.#usuarioId = validarId(valor, 'El ID de persona'); }
    get redSocialId() { return this.#redSocialId; }
    set redSocialId(valor) { this.#redSocialId = validarId(valor, 'El ID de red social'); }
    get redSocial() { return this.#redSocial; }
    set redSocial(valor) { this.#redSocial = valor === undefined ? undefined : validarTexto(valor, 'La red social', 50); }
    get urlPerfil() { return this.#urlPerfil; }
    set urlPerfil(valor) {
        if (typeof valor !== 'string') throw new TypeError('La URL del perfil es obligatoria.');
        const url = new URL(valor);
        if (!['http:', 'https:'].includes(url.protocol)) {
            throw new TypeError('La URL del perfil debe utilizar HTTP o HTTPS.');
        }
        this.#urlPerfil = url.toString();
    }

    toJSON() {
        return {
            usuario_id: this.usuarioId,
            red_social_id: this.redSocialId,
            ...(this.redSocial ? { red_social: this.redSocial } : {}),
            url_perfil: this.urlPerfil
        };
    }
}
