/**
 * Configuración de variables de entorno para tests
 */

// Configurar variables de entorno para tests
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'error';
process.env.CACHE_ENABLED = 'false';
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.SESSION_SECRET = 'test-secret-key';
process.env.PORT = '3001';
