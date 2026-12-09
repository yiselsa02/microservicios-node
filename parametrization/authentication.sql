CREATE SCHEMA IF NOT EXISTS authentication;

CREATE TABLE IF NOT EXISTS authentication.usuario (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(320) NOT NULL,
    contrasena TEXT,
    proveedor VARCHAR(20) NOT NULL DEFAULT 'local',
    proveedor_id TEXT,
    correo_verificado BOOLEAN NOT NULL DEFAULT FALSE,
    token_verificacion CHAR(64),
    token_expiracion TIMESTAMPTZ,
    codigo_verificacion_hash TEXT,
    codigo_verificacion_expiracion TIMESTAMPTZ,
    intentos_verificacion SMALLINT NOT NULL DEFAULT 0
        CHECK (intentos_verificacion BETWEEN 0 AND 5),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE authentication.usuario
    ADD COLUMN IF NOT EXISTS nombre VARCHAR(100),
    ADD COLUMN IF NOT EXISTS correo VARCHAR(320),
    ADD COLUMN IF NOT EXISTS contrasena TEXT,
    ADD COLUMN IF NOT EXISTS proveedor VARCHAR(20) NOT NULL DEFAULT 'local',
    ADD COLUMN IF NOT EXISTS proveedor_id TEXT,
    ADD COLUMN IF NOT EXISTS correo_verificado BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS token_verificacion CHAR(64),
    ADD COLUMN IF NOT EXISTS token_expiracion TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS codigo_verificacion_hash TEXT,
    ADD COLUMN IF NOT EXISTS codigo_verificacion_expiracion TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS intentos_verificacion SMALLINT NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE UNIQUE INDEX IF NOT EXISTS usuario_correo_lower_unique
    ON authentication.usuario (LOWER(correo));
CREATE INDEX IF NOT EXISTS usuario_token_verificacion_idx
    ON authentication.usuario (token_verificacion)
    WHERE token_verificacion IS NOT NULL;

CREATE TABLE IF NOT EXISTS authentication.usuario_proveedor (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES authentication.usuario(id) ON DELETE CASCADE,
    proveedor VARCHAR(20) NOT NULL CHECK (proveedor IN ('google', 'facebook')),
    proveedor_id TEXT NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (proveedor, proveedor_id),
    UNIQUE (usuario_id, proveedor)
);

CREATE TABLE IF NOT EXISTS authentication.oauth_estado (
    id BIGSERIAL PRIMARY KEY,
    proveedor VARCHAR(20) NOT NULL CHECK (proveedor IN ('google', 'facebook')),
    estado_hash CHAR(64) NOT NULL UNIQUE,
    expiracion TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS oauth_estado_expiracion_idx
    ON authentication.oauth_estado (expiracion);

CREATE TABLE IF NOT EXISTS authentication.oauth_codigo (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES authentication.usuario(id) ON DELETE CASCADE,
    codigo_hash CHAR(64) NOT NULL UNIQUE,
    expiracion TIMESTAMPTZ NOT NULL,
    usado BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS oauth_codigo_expiracion_idx
    ON authentication.oauth_codigo (expiracion)
    WHERE usado = FALSE;

INSERT INTO authentication.usuario (nombre, correo, proveedor, correo_verificado)
VALUES ('Usuario Ficticio', 'usuario-ejemplo@example.invalid', 'local', FALSE)
ON CONFLICT DO NOTHING;
