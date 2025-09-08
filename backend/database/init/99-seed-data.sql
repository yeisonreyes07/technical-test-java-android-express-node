-- =====================================================
-- DATOS DE PRUEBA PARA LA APLICACIÓN
-- =====================================================
-- Este archivo contiene datos de prueba para desarrollo y testing

USE express_app;

-- Limpiar datos existentes (opcional - descomenta si quieres resetear)
-- DELETE FROM cupos;
-- DELETE FROM usuarios_movil;
-- DELETE FROM users;

-- =====================================================
-- USUARIOS MÓVILES DE PRUEBA
-- =====================================================

INSERT INTO usuarios_movil (
    nombre, 
    mail
) VALUES 
-- Usuarios con múltiples líneas (prepago y postpago)
('Juan Pérez', 'juan.perez@example.com'),
('María García', 'maria.garcia@example.com'),
('Carlos López', 'carlos.lopez@example.com'),
('Ana Martín', 'ana.martin@example.com'),
('Pedro Rodríguez', 'pedro.rodriguez@example.com'),

-- Usuarios con solo línea prepago
('Laura Sánchez', 'laura.sanchez@example.com'),
('Miguel Torres', 'miguel.torres@example.com'),
('Carmen Ruiz', 'carmen.ruiz@example.com'),

-- Usuarios con solo línea postpago
('Roberto Silva', 'roberto.silva@example.com'),
('Isabel Morales', 'isabel.morales@example.com'),
('Diego Herrera', 'diego.herrera@example.com'),

-- Usuarios adicionales para pruebas
('Valentina Castro', 'valentina.castro@example.com'),
('Andrés Jiménez', 'andres.jimenez@example.com'),
('Sofía Mendoza', 'sofia.mendoza@example.com');

-- =====================================================
-- LÍNEAS MÓVILES DE PRUEBA
-- =====================================================

INSERT INTO lineas_movil (
    usuario_id,
    numero_movil,
    plataforma,
    activa,
    fecha_activacion
) VALUES 
-- Usuarios con múltiples líneas (prepago y postpago)
-- Juan Pérez (ID: 1) - tiene prepago y postpago
(1, '04241234567', 'prepago', TRUE, '2024-01-15 10:00:00'),
(1, '04141234567', 'postpago', TRUE, '2024-01-20 14:30:00'),

-- María García (ID: 2) - tiene prepago y postpago
(2, '04241234568', 'prepago', TRUE, '2024-02-01 09:15:00'),
(2, '04141234568', 'postpago', TRUE, '2024-02-05 16:45:00'),

-- Carlos López (ID: 3) - tiene prepago y postpago
(3, '04241234569', 'prepago', TRUE, '2024-02-10 11:20:00'),
(3, '04141234569', 'postpago', TRUE, '2024-02-12 13:10:00'),

-- Ana Martín (ID: 4) - tiene prepago y postpago
(4, '04241234570', 'prepago', TRUE, '2024-02-15 08:30:00'),
(4, '04141234570', 'postpago', TRUE, '2024-02-18 15:25:00'),

-- Pedro Rodríguez (ID: 5) - tiene prepago y postpago
(5, '04241234571', 'prepago', TRUE, '2024-02-20 12:00:00'),
(5, '04141234571', 'postpago', TRUE, '2024-02-22 17:40:00'),

-- Usuarios con solo línea prepago
-- Laura Sánchez (ID: 6)
(6, '04241234572', 'prepago', TRUE, '2024-03-01 10:15:00'),

-- Miguel Torres (ID: 7)
(7, '04241234573', 'prepago', TRUE, '2024-03-05 14:20:00'),

-- Carmen Ruiz (ID: 8)
(8, '04241234574', 'prepago', TRUE, '2024-03-10 09:45:00'),

-- Usuarios con solo línea postpago
-- Roberto Silva (ID: 9)
(9, '04141234572', 'postpago', TRUE, '2024-03-15 11:30:00'),

-- Isabel Morales (ID: 10)
(10, '04141234573', 'postpago', TRUE, '2024-03-18 16:15:00'),

-- Diego Herrera (ID: 11)
(11, '04141234574', 'postpago', TRUE, '2024-03-20 13:50:00'),

-- Usuarios adicionales
-- Valentina Castro (ID: 12) - tiene prepago y postpago
(12, '04241234575', 'prepago', TRUE, '2024-03-25 08:00:00'),
(12, '04141234575', 'postpago', TRUE, '2024-03-28 12:30:00'),

-- Andrés Jiménez (ID: 13) - solo prepago
(13, '04241234576', 'prepago', TRUE, '2024-04-01 15:20:00'),

-- Sofía Mendoza (ID: 14) - solo postpago
(14, '04141234576', 'postpago', TRUE, '2024-04-05 10:45:00');

-- =====================================================
-- CUPOS DE PRUEBA
-- =====================================================

-- Insertar cupos usando subconsultas para obtener los IDs correctos
INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 15.50, 500.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'juan.perez@example.com' AND l.plataforma = 'prepago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 0.00, 5000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'juan.perez@example.com' AND l.plataforma = 'postpago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 25.00, 1000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'maria.garcia@example.com' AND l.plataforma = 'prepago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 0.00, 10000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'maria.garcia@example.com' AND l.plataforma = 'postpago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 10.00, 200.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'carlos.lopez@example.com' AND l.plataforma = 'prepago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 0.00, 2000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'carlos.lopez@example.com' AND l.plataforma = 'postpago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 50.00, 2000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'ana.martin@example.com' AND l.plataforma = 'prepago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 0.00, 15000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'ana.martin@example.com' AND l.plataforma = 'postpago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 5.00, 100.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'pedro.rodriguez@example.com' AND l.plataforma = 'prepago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 0.00, 3000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'pedro.rodriguez@example.com' AND l.plataforma = 'postpago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 20.00, 800.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'laura.sanchez@example.com' AND l.plataforma = 'prepago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 30.00, 1200.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'miguel.torres@example.com' AND l.plataforma = 'prepago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 18.75, 600.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'carmen.ruiz@example.com' AND l.plataforma = 'prepago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 0.00, 4000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'roberto.silva@example.com' AND l.plataforma = 'postpago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 0.00, 6000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'isabel.morales@example.com' AND l.plataforma = 'postpago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 0.00, 8000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'diego.herrera@example.com' AND l.plataforma = 'postpago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 22.50, 900.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'valentina.castro@example.com' AND l.plataforma = 'prepago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 0.00, 7000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'valentina.castro@example.com' AND l.plataforma = 'postpago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 35.00, 1500.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'andres.jimenez@example.com' AND l.plataforma = 'prepago';

INSERT INTO cupos (linea_id, saldo, datos, fecha_actualizacion)
SELECT l.id, 0.00, 5000.00, '2024-04-01 10:00:00'
FROM lineas_movil l 
INNER JOIN usuarios_movil u ON l.usuario_id = u.id 
WHERE u.mail = 'sofia.mendoza@example.com' AND l.plataforma = 'postpago';

-- =====================================================
-- USUARIOS WEB DE PRUEBA (opcional)
-- =====================================================

INSERT IGNORE INTO users (
    fullName, 
    email, 
    password, 
    createdAt, 
    updatedAt
) VALUES 
('Admin Sistema', 'admin@movistar.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewVl8k8kH8.ZFc.2', NOW(), NOW()),
('Operador 1', 'operador1@movistar.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewVl8k8kH8.ZFc.2', NOW(), NOW()),
('Operador 2', 'operador2@movistar.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewVl8k8kH8.ZFc.2', NOW(), NOW());

-- =====================================================
-- CONFIRMACIÓN DE DATOS INSERTADOS
-- =====================================================

SELECT 'Datos de prueba insertados exitosamente' as mensaje;

-- Mostrar resumen de datos insertados
SELECT 
    'Usuarios móviles' as tabla,
    COUNT(*) as total_registros
FROM usuarios_movil

UNION ALL

SELECT 
    'Líneas móviles' as tabla,
    COUNT(*) as total_registros
FROM lineas_movil

UNION ALL

SELECT 
    'Cupos' as tabla,
    COUNT(*) as total_registros
FROM cupos

UNION ALL

SELECT 
    'Usuarios web' as tabla,
    COUNT(*) as total_registros
FROM users;

-- Mostrar algunos ejemplos de datos
SELECT 'Ejemplos de usuarios con múltiples líneas y cupos:' as info;
SELECT 
    u.nombre, 
    u.mail, 
    l.numero_movil, 
    l.plataforma, 
    c.saldo, 
    c.datos 
FROM usuarios_movil u
LEFT JOIN lineas_movil l ON u.id = l.usuario_id
LEFT JOIN cupos c ON l.id = c.linea_id
WHERE l.activa = TRUE
ORDER BY u.nombre, l.plataforma
LIMIT 10;

-- Mostrar usuarios con múltiples líneas
SELECT 'Usuarios con múltiples líneas (prepago y postpago):' as info;
SELECT 
    u.nombre,
    u.mail,
    COUNT(l.id) as total_lineas,
    GROUP_CONCAT(CONCAT(l.numero_movil, ' (', l.plataforma, ')') SEPARATOR ', ') as lineas
FROM usuarios_movil u
INNER JOIN lineas_movil l ON u.id = l.usuario_id
WHERE l.activa = TRUE
GROUP BY u.id, u.nombre, u.mail
HAVING COUNT(l.id) > 1
ORDER BY u.nombre;
