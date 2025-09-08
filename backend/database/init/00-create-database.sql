-- =====================================================
-- SCRIPT DE CREACIÓN DE BASE DE DATOS
-- =====================================================
-- Este script crea la base de datos y configura el usuario
-- para la aplicación Express con MySQL

-- Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS express_app 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Usar la base de datos creada
USE express_app;

-- Crear usuario específico para la aplicación (opcional)
-- Descomenta las siguientes líneas si quieres crear un usuario específico
-- CREATE USER IF NOT EXISTS 'app_user'@'localhost' IDENTIFIED BY 'app_password';
-- GRANT ALL PRIVILEGES ON express_app.* TO 'app_user'@'localhost';
-- FLUSH PRIVILEGES;

-- Mostrar confirmación
SELECT 'Base de datos express_app creada exitosamente' as mensaje;
SHOW DATABASES LIKE 'express_app';
