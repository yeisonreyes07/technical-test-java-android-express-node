-- Base de datos para la aplicación Express
USE express_app;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    resetToken VARCHAR(255) NULL,
    resetTokenExpiry DATETIME NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de sesiones (utilizada por connect-session-sequelize)
CREATE TABLE IF NOT EXISTS sessions (
    sid VARCHAR(36) NOT NULL PRIMARY KEY,
    expires DATETIME,
    data TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices adicionales para mejor rendimiento
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_reset_token ON users(resetToken);
CREATE INDEX idx_sessions_expires ON sessions(expires);
