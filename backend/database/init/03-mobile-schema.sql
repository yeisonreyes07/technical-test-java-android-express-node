-- Esquema de base de datos para aplicación móvil
-- Gestión de usuarios y líneas para telefonía móvil
-- Esquema actualizado: Usuarios pueden tener múltiples líneas (prepago y postpago)
USE express_app;

-- Eliminar tablas si existen (para recrear el esquema)
-- Nota: Se eliminan en orden inverso debido a las restricciones de clave foránea
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS cupos;
DROP TABLE IF EXISTS lineas_movil;
DROP TABLE IF EXISTS usuarios_movil;
SET FOREIGN_KEY_CHECKS = 1;

-- Tabla de usuarios para aplicación móvil (sin número móvil único)
CREATE TABLE usuarios_movil (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    mail VARCHAR(255) NOT NULL UNIQUE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultima_conexion TIMESTAMP NULL,
    
    -- Validaciones a nivel de base de datos
    CONSTRAINT chk_mail_format 
        CHECK (mail REGEXP '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT chk_nombre_length 
        CHECK (CHAR_LENGTH(nombre) >= 2)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de líneas móviles (un usuario puede tener múltiples líneas)
CREATE TABLE lineas_movil (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    numero_movil VARCHAR(12) NOT NULL UNIQUE,
    plataforma ENUM('prepago', 'postpago') NOT NULL,
    activa BOOLEAN DEFAULT TRUE,
    fecha_activacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Validaciones a nivel de base de datos
    CONSTRAINT chk_numero_movil_format 
        CHECK (numero_movil REGEXP '^0(424|414)[0-9]{7}$'),
    CONSTRAINT chk_plataforma_valida CHECK (plataforma IN ('prepago', 'postpago')),
    
    -- Clave foránea hacia usuarios_movil
    CONSTRAINT fk_lineas_usuario 
        FOREIGN KEY (usuario_id) REFERENCES usuarios_movil(id) 
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de cupos para gestión de saldo y datos (vinculada a líneas)
CREATE TABLE cupos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    linea_id INT NOT NULL,
    saldo DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    datos DECIMAL(8,2) NOT NULL DEFAULT 0.00, -- En MB
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    fecha_recarga TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_vencimiento TIMESTAMP NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    observaciones TEXT NULL,
    usuario_id INT NULL,
    linea_tipo ENUM('prepago', 'postpago') NULL,
    
    -- Validaciones a nivel de base de datos
    CONSTRAINT chk_saldo_positivo CHECK (saldo >= 0),
    CONSTRAINT chk_datos_positivo CHECK (datos >= 0),
    
    -- Clave foránea hacia lineas_movil
    CONSTRAINT fk_cupos_linea 
        FOREIGN KEY (linea_id) REFERENCES lineas_movil(id) 
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    -- Clave foránea hacia usuarios_movil
    CONSTRAINT fk_cupos_usuario 
        FOREIGN KEY (usuario_id) REFERENCES usuarios_movil(id) 
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices para optimización de consultas móviles
CREATE INDEX idx_usuarios_movil_mail ON usuarios_movil(mail);

CREATE INDEX idx_lineas_movil_usuario ON lineas_movil(usuario_id);
CREATE INDEX idx_lineas_movil_numero ON lineas_movil(numero_movil);
CREATE INDEX idx_lineas_movil_plataforma ON lineas_movil(plataforma);
CREATE INDEX idx_lineas_movil_activa ON lineas_movil(activa);

CREATE INDEX idx_cupos_linea ON cupos(linea_id);
CREATE INDEX idx_cupos_fecha ON cupos(fecha_actualizacion);
CREATE INDEX idx_cupos_usuario ON cupos(usuario_id);
CREATE INDEX idx_cupos_vencimiento ON cupos(fecha_vencimiento);
CREATE INDEX idx_cupos_activo ON cupos(activo);
CREATE INDEX idx_cupos_linea_tipo ON cupos(linea_tipo);

-- Índice compuesto para consultas frecuentes
CREATE INDEX idx_lineas_usuario_plataforma ON lineas_movil(usuario_id, plataforma);

-- Vista para consultas optimizadas de usuarios con sus líneas y cupos
CREATE OR REPLACE VIEW vista_usuarios_lineas_cupos AS
SELECT 
    u.id as usuario_id,
    u.nombre,
    u.mail,
    l.id as linea_id,
    l.numero_movil,
    l.plataforma,
    l.activa,
    l.fecha_activacion,
    c.id as cupo_id,
    c.saldo,
    c.datos,
    c.fecha_actualizacion
FROM usuarios_movil u
LEFT JOIN lineas_movil l ON u.id = l.usuario_id
LEFT JOIN cupos c ON l.id = c.linea_id;

-- Comentarios para documentación
ALTER TABLE usuarios_movil COMMENT = 'Tabla de usuarios móviles: id, nombre, mail (sin número móvil único)';
ALTER TABLE lineas_movil COMMENT = 'Tabla de líneas móviles: id, usuario_id, numero_movil, plataforma (prepago/postpago)';
ALTER TABLE cupos COMMENT = 'Tabla de cupos: id, linea_id, saldo, datos (vinculada a líneas)';

-- Mostrar estructura creada
SELECT 'Esquema actualizado para aplicación móvil creado exitosamente' as mensaje;
SHOW TABLES LIKE '%movil%';
SHOW TABLES LIKE 'cupos';
