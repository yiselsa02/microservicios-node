CREATE SCHEMA IF NOT EXISTS authentication;

CREATE TABLE IF NOT EXISTS authentication.usuario (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(320) NOT NULL UNIQUE,
    contrasena TEXT,
    proveedor VARCHAR(20) NOT NULL DEFAULT 'local',
    proveedor_id VARCHAR(255),
    correo_verificado BOOLEAN NOT NULL DEFAULT FALSE,
    token_verificacion VARCHAR(64),
    token_expiracion TIMESTAMPTZ,
    codigo_verificacion_hash TEXT,
    codigo_verificacion_expiracion TIMESTAMPTZ,
    intentos_verificacion SMALLINT NOT NULL DEFAULT 0,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS authentication.usuario_proveedor (
    usuario_id BIGINT NOT NULL REFERENCES authentication.usuario(id) ON DELETE CASCADE,
    proveedor VARCHAR(20) NOT NULL,
    proveedor_id VARCHAR(255) NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (proveedor, proveedor_id),
    UNIQUE (usuario_id, proveedor)
);

CREATE TABLE IF NOT EXISTS authentication.oauth_estado (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    proveedor VARCHAR(20) NOT NULL,
    estado_hash VARCHAR(64) NOT NULL,
    expiracion TIMESTAMPTZ NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS authentication.oauth_codigo (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES authentication.usuario(id) ON DELETE CASCADE,
    codigo_hash VARCHAR(64) NOT NULL,
    expiracion TIMESTAMPTZ NOT NULL,
    usado BOOLEAN NOT NULL DEFAULT FALSE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
