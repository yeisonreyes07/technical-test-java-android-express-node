-- Esquema unificado para la aplicación Movistar
-- Combina usuarios administrativos y usuarios móviles en una estructura coherente
USE express_app;

-- Eliminar tablas existentes si existen
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS cupos;
DROP TABLE IF EXISTS lineas_movil;
DROP TABLE IF EXISTS usuarios_movil;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS sessions;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- TABLA DE USUARIOS UNIFICADA
-- ============================================

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Información básica
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    
    -- Campos para usuarios administrativos
    password VARCHAR(255) NULL, -- NULL para usuarios móviles
    reset_token VARCHAR(255) NULL,
    reset_token_expiry DATETIME NULL,
    
    -- Campos para usuarios móviles
    activo BOOLEAN DEFAULT TRUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultima_conexion TIMESTAMP NULL,
    
    -- Metadatos
    tipo_usuario ENUM('admin', 'movil') NOT NULL DEFAULT 'movil',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Validaciones a nivel de base de datos
    CONSTRAINT chk_email_format 
        CHECK (email REGEXP '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT chk_nombre_length 
        CHECK (CHAR_LENGTH(nombre) >= 2),
    CONSTRAINT chk_password_required_for_admin
        CHECK (tipo_usuario != 'admin' OR password IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA DE LÍNEAS MÓVILES
-- ============================================

CREATE TABLE lineas_movil (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    numero_movil VARCHAR(12) NOT NULL UNIQUE,
    plataforma ENUM('prepago', 'postpago') NOT NULL,
    activa BOOLEAN DEFAULT TRUE,
    fecha_activacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Validaciones a nivel de base de datos
    CONSTRAINT chk_numero_movil_format 
        CHECK (numero_movil REGEXP '^0(424|414)[0-9]{7}$'),
    CONSTRAINT chk_plataforma_valida 
        CHECK (plataforma IN ('prepago', 'postpago')),
    
    -- Clave foránea hacia usuarios
    CONSTRAINT fk_lineas_usuario 
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) 
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA DE CUPOS
-- ============================================

CREATE TABLE cupos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    linea_id INT NOT NULL,
    usuario_id INT NULL, -- Para compatibilidad con consultas directas
    
    -- Datos del cupo
    saldo DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    datos DECIMAL(8,2) NOT NULL DEFAULT 0.00, -- En MB
    
    -- Fechas
    fecha_recarga TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    fecha_vencimiento TIMESTAMP NULL,
    
    -- Estado y metadatos
    activo BOOLEAN DEFAULT TRUE,
    observaciones TEXT NULL,
    linea_tipo ENUM('prepago', 'postpago') NULL,
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Validaciones a nivel de base de datos
    CONSTRAINT chk_saldo_positivo CHECK (saldo >= 0),
    CONSTRAINT chk_datos_positivo CHECK (datos >= 0),
    
    -- Claves foráneas
    CONSTRAINT fk_cupos_linea 
        FOREIGN KEY (linea_id) REFERENCES lineas_movil(id) 
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_cupos_usuario 
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) 
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA DE SESIONES
-- ============================================

CREATE TABLE sessions (
    sid VARCHAR(36) NOT NULL PRIMARY KEY,
    expires DATETIME,
    data TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ============================================

-- Índices para usuarios
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_tipo ON usuarios(tipo_usuario);
CREATE INDEX idx_usuarios_activo ON usuarios(activo);
CREATE INDEX idx_usuarios_reset_token ON usuarios(reset_token);

-- Índices para líneas móviles
CREATE INDEX idx_lineas_usuario ON lineas_movil(usuario_id);
CREATE INDEX idx_lineas_numero ON lineas_movil(numero_movil);
CREATE INDEX idx_lineas_plataforma ON lineas_movil(plataforma);
CREATE INDEX idx_lineas_activa ON lineas_movil(activa);
CREATE INDEX idx_lineas_usuario_plataforma ON lineas_movil(usuario_id, plataforma);

-- Índices para cupos
CREATE INDEX idx_cupos_linea ON cupos(linea_id);
CREATE INDEX idx_cupos_usuario ON cupos(usuario_id);
CREATE INDEX idx_cupos_fecha_actualizacion ON cupos(fecha_actualizacion);
CREATE INDEX idx_cupos_fecha_vencimiento ON cupos(fecha_vencimiento);
CREATE INDEX idx_cupos_activo ON cupos(activo);
CREATE INDEX idx_cupos_linea_tipo ON cupos(linea_tipo);

-- Índices para sesiones
CREATE INDEX idx_sessions_expires ON sessions(expires);

-- ============================================
-- VISTAS PARA CONSULTAS OPTIMIZADAS
-- ============================================

-- Vista para usuarios móviles con sus líneas y cupos activos
CREATE OR REPLACE VIEW vista_usuarios_movil_completos AS
SELECT 
    u.id as usuario_id,
    u.nombre,
    u.email,
    u.activo,
    u.fecha_registro,
    u.ultima_conexion,
    l.id as linea_id,
    l.numero_movil,
    l.plataforma,
    l.activa as linea_activa,
    l.fecha_activacion,
    c.id as cupo_id,
    c.saldo,
    c.datos,
    c.fecha_actualizacion,
    c.fecha_vencimiento,
    c.activo as cupo_activo,
    c.observaciones
FROM usuarios u
LEFT JOIN lineas_movil l ON u.id = l.usuario_id AND l.activa = TRUE
LEFT JOIN cupos c ON l.id = c.linea_id AND c.activo = TRUE
WHERE u.tipo_usuario = 'movil' AND u.activo = TRUE;

-- Vista para estadísticas de cupos por plataforma
CREATE OR REPLACE VIEW vista_estadisticas_cupos AS
SELECT 
    l.plataforma,
    COUNT(c.id) as total_cupos,
    SUM(c.saldo) as saldo_total,
    AVG(c.datos) as promedio_datos,
    COUNT(CASE WHEN c.fecha_vencimiento < NOW() THEN 1 END) as cupos_vencidos,
    COUNT(CASE WHEN c.fecha_vencimiento BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 7 DAY) THEN 1 END) as cupos_por_vencer
FROM lineas_movil l
LEFT JOIN cupos c ON l.id = c.linea_id AND c.activo = TRUE
WHERE l.activa = TRUE
GROUP BY l.plataforma;

-- ============================================
-- TRIGGERS PARA MANTENER CONSISTENCIA
-- ============================================

-- Trigger para actualizar usuario_id en cupos cuando se crea una línea
DELIMITER //
CREATE TRIGGER tr_cupos_update_usuario_id
AFTER INSERT ON cupos
FOR EACH ROW
BEGIN
    IF NEW.usuario_id IS NULL THEN
        UPDATE cupos c
        JOIN lineas_movil l ON c.linea_id = l.id
        SET c.usuario_id = l.usuario_id
        WHERE c.id = NEW.id;
    END IF;
END//
DELIMITER ;

-- ============================================
-- COMENTARIOS PARA DOCUMENTACIÓN
-- ============================================

ALTER TABLE usuarios COMMENT = 'Tabla unificada de usuarios: administradores y usuarios móviles';
ALTER TABLE lineas_movil COMMENT = 'Líneas móviles asociadas a usuarios';
ALTER TABLE cupos COMMENT = 'Cupos/recargas de saldo y datos para líneas móviles';
ALTER TABLE sessions COMMENT = 'Sesiones de usuarios administrativos';

-- ============================================
-- DATOS DE PRUEBA
-- ============================================

-- Insertar usuario administrativo
INSERT INTO usuarios (nombre, email, password, tipo_usuario) VALUES
('Administrador', 'admin@movistar.com', '$2b$10$rQZ8K9mN2pL3sT4uV5wX6yZ7aB8cD9eF0gH1iJ2kL3mN4oP5qR6sT7uV8wX9yZ', 'admin');

-- Insertar usuarios móviles de prueba
INSERT INTO usuarios (nombre, email, tipo_usuario, activo) VALUES
('Juan Pérez', 'juan.perez@example.com', 'movil', TRUE),
('María García', 'maria.garcia@example.com', 'movil', TRUE),
('Carlos López', 'carlos.lopez@example.com', 'movil', TRUE),
('Ana Martín', 'ana.martin@example.com', 'movil', TRUE),
('Pedro Rodríguez', 'pedro.rodriguez@example.com', 'movil', TRUE);

-- Insertar líneas móviles de prueba
INSERT INTO lineas_movil (usuario_id, numero_movil, plataforma, activa) VALUES
(2, '04241000001', 'prepago', TRUE),
(2, '04141000001', 'postpago', TRUE),
(3, '04241000002', 'prepago', TRUE),
(3, '04141000002', 'postpago', TRUE),
(4, '04241000003', 'prepago', TRUE),
(5, '04141000004', 'postpago', TRUE),
(6, '04241000005', 'prepago', TRUE);

-- Insertar cupos de prueba
INSERT INTO cupos (linea_id, usuario_id, saldo, datos, fecha_vencimiento, activo, linea_tipo) VALUES
(1, 2, 15.50, 500.00, DATE_ADD(NOW(), INTERVAL 25 DAY), TRUE, 'prepago'),
(2, 2, 25.00, 1000.00, NULL, TRUE, 'postpago'),
(3, 3, 10.00, 200.00, DATE_ADD(NOW(), INTERVAL 3 DAY), TRUE, 'prepago'),
(4, 3, 50.00, 2000.00, NULL, TRUE, 'postpago'),
(5, 4, 5.00, 100.00, DATE_ADD(NOW(), INTERVAL 15 DAY), TRUE, 'prepago'),
(6, 5, 30.00, 1500.00, NULL, TRUE, 'postpago'),
(7, 6, 20.00, 800.00, DATE_ADD(NOW(), INTERVAL 10 DAY), TRUE, 'prepago');

-- Mostrar estructura creada
SELECT 'Esquema unificado creado exitosamente' as mensaje;
SHOW TABLES;
