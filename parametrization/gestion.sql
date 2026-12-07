CREATE SCHEMA IF NOT EXISTS personal_management;

CREATE TABLE IF NOT EXISTS personal_management.usuario (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    estado SMALLINT NOT NULL DEFAULT 1
);
