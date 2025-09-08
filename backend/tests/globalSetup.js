/**
 * Configuración global para Jest
 */

module.exports = async () => {
  // Configurar variables de entorno globales
  process.env.NODE_ENV = 'test';
  process.env.LOG_LEVEL = 'error';
  process.env.CACHE_ENABLED = 'false';

  console.log('🚀 Configuración global de tests iniciada');
};
