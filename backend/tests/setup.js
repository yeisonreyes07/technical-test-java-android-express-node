/**
 * Configuración de tests para la API Movistar
 */

const { Sequelize } = require('sequelize');
const path = require('path');

// Configuración de base de datos de prueba
const testDbConfig = {
  dialect: 'sqlite',
  storage: ':memory:', // Base de datos en memoria para tests
  logging: false, // Deshabilitar logging en tests
  define: {
    timestamps: true,
    underscored: false,
  },
};

// Crear instancia de Sequelize para tests
const sequelize = new Sequelize(testDbConfig);

// Configurar variables de entorno para tests
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'error'; // Solo errores en tests
process.env.CACHE_ENABLED = 'false'; // Deshabilitar caché en tests

// Función para configurar la base de datos de prueba
async function setupTestDatabase() {
  try {
    // Importar modelos
    const { UsuarioMovil, LineaMovil, Cupo } = require('../app/models');

    // Sincronizar modelos con la base de datos de prueba
    await sequelize.sync({ force: true });

    console.log('✅ Base de datos de prueba configurada');
    return { sequelize, UsuarioMovil, LineaMovil, Cupo };
  } catch (error) {
    console.error('❌ Error configurando base de datos de prueba:', error);
    throw error;
  }
}

// Función para limpiar la base de datos después de cada test
async function cleanupTestDatabase() {
  try {
    await sequelize.close();
  } catch (error) {
    console.error('Error cerrando conexión de prueba:', error);
  }
}

// Función para crear datos de prueba
async function createTestData() {
  const { UsuarioMovil, LineaMovil, Cupo } = require('../app/models');

  // Crear usuarios de prueba
  const usuario1 = await UsuarioMovil.create({
    nombre: 'Juan Pérez',
    mail: 'juan.perez@test.com',
  });

  const usuario2 = await UsuarioMovil.create({
    nombre: 'María García',
    mail: 'maria.garcia@test.com',
  });

  // Crear líneas de prueba
  const linea1 = await LineaMovil.create({
    usuario_id: usuario1.id,
    numero_movil: '04241000001',
    plataforma: 'prepago',
    activa: true,
  });

  const linea2 = await LineaMovil.create({
    usuario_id: usuario1.id,
    numero_movil: '04141000001',
    plataforma: 'postpago',
    activa: true,
  });

  const linea3 = await LineaMovil.create({
    usuario_id: usuario2.id,
    numero_movil: '04241000002',
    plataforma: 'prepago',
    activa: true,
  });

  // Crear cupos de prueba
  await Cupo.create({
    linea_id: linea1.id,
    usuario_id: usuario1.id,
    saldo: 15.5,
    datos: 500.0,
    fecha_vencimiento: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    activo: true,
    linea_tipo: 'prepago',
  });

  await Cupo.create({
    linea_id: linea2.id,
    usuario_id: usuario1.id,
    saldo: 25.0,
    datos: 1000.0,
    activo: true,
    linea_tipo: 'postpago',
  });

  await Cupo.create({
    linea_id: linea3.id,
    usuario_id: usuario2.id,
    saldo: 10.0,
    datos: 200.0,
    fecha_vencimiento: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    activo: true,
    linea_tipo: 'prepago',
  });

  return { usuario1, usuario2, linea1, linea2, linea3 };
}

module.exports = {
  setupTestDatabase,
  cleanupTestDatabase,
  createTestData,
  sequelize,
};
