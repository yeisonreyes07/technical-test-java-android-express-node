#!/usr/bin/env node

/**
 * Script de configuración de base de datos
 * Inicializa la base de datos y la puebla con datos de prueba
 *
 * Esquema actualizado:
 * - usuarios_movil: id, nombre, mail (sin número móvil único)
 * - lineas_movil: id, usuario_id, numero_movil, plataforma, activa, fecha_activacion
 * - cupos: id, linea_id, saldo, datos, fecha_actualizacion
 * - Formato números: 0424xxxxxxx (prepago), 0414xxxxxxx (postpago)
 * - Los usuarios pueden tener múltiples líneas (prepago y postpago)
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Configuración de la base de datos
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'rootpassword',
  database: 'express_app',
  multipleStatements: true,
};

// Colores para la consola
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logStep(step, message) {
  log(`\n${colors.cyan}[${step}]${colors.reset} ${message}`);
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

/**
 * Ejecuta un archivo SQL
 */
async function executeSqlFile(connection, filePath) {
  try {
    const sqlContent = fs.readFileSync(filePath, 'utf8');

    if (!sqlContent.trim()) {
      logWarning(`Archivo vacío: ${filePath}`);
      return;
    }

    log(`   Ejecutando: ${path.basename(filePath)}`);

    // Dividir el contenido en declaraciones individuales
    // Primero, remover comentarios de línea
    const cleanContent = sqlContent
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n');

    const statements = cleanContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    for (const statement of statements) {
      if (statement.trim()) {
        try {
          // Mostrar el statement que se está ejecutando (solo los primeros 50 caracteres)
          if (statement.length > 50) {
            log(`   📝 Ejecutando: ${statement.substring(0, 50)}...`);
          } else {
            log(`   📝 Ejecutando: ${statement}`);
          }
          await connection.query(statement);
        } catch (error) {
          // Ignorar errores de índices duplicados, tablas existentes o no existentes
          if (
            error.message.includes('Duplicate key name') ||
            error.message.includes('already exists') ||
            error.message.includes("doesn't exist") ||
            (error.message.includes('Table') &&
              error.message.includes('already exists'))
          ) {
            log(`   ⚠️  Advertencia: ${error.message.split('\n')[0]}`);
            continue;
          }
          // Mostrar más información sobre errores críticos
          log(`   ❌ Error en statement: ${statement.substring(0, 100)}...`);
          throw error;
        }
      }
    }

    logSuccess(`   Completado: ${path.basename(filePath)}`);
  } catch (error) {
    logError(`   Error en ${path.basename(filePath)}: ${error.message}`);
    throw error;
  }
}

/**
 * Verifica la conexión a la base de datos
 */
async function testConnection() {
  try {
    logStep('1', 'Probando conexión a MySQL...');

    // Crear conexión sin base de datos para la prueba inicial
    const testConfig = { ...dbConfig };
    delete testConfig.database;

    const connection = await mysql.createConnection(testConfig);
    await connection.ping();
    await connection.end();

    logSuccess('Conexión a MySQL exitosa');
    return true;
  } catch (error) {
    logError(`Error de conexión: ${error.message}`);
    log('\n💡 Sugerencias:');
    log('   - Verifica que MySQL esté ejecutándose');
    log('   - Revisa las credenciales en el archivo .env');
    log('   - Asegúrate de que el puerto 3306 esté disponible');
    return false;
  }
}

/**
 * Inicializa la base de datos
 */
async function initializeDatabase() {
  let connection;

  try {
    logStep('2', 'Inicializando base de datos...');

    // Conectar sin base de datos
    const testConfig = { ...dbConfig };
    delete testConfig.database;
    connection = await mysql.createConnection(testConfig);

    // Crear base de datos
    await connection.query(
      'CREATE DATABASE IF NOT EXISTS express_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    await connection.query('USE express_app');

    // Ejecutar archivos SQL de inicialización
    const sqlFiles = [
      'database/init/00-create-database.sql',
      'database/init/01-schema.sql',
      'database/init/03-mobile-schema.sql',
      'database/init/99-seed-data.sql',
    ];

    for (const sqlFile of sqlFiles) {
      const filePath = path.join(__dirname, '..', sqlFile);
      if (fs.existsSync(filePath)) {
        log(`   Ejecutando: ${sqlFile}`);
        await executeSqlFile(connection, filePath);
      } else {
        log(`   ⚠️  Archivo no encontrado: ${sqlFile}`, 'yellow');
      }
    }

    logSuccess('Base de datos inicializada correctamente');
  } catch (error) {
    logError(`Error durante la inicialización: ${error.message}`);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

/**
 * Verifica que los datos se insertaron correctamente
 */
async function verifyData() {
  try {
    logStep('3', 'Verificando datos insertados...');

    const connection = await mysql.createConnection(dbConfig);

    // Verificar usuarios móviles
    const [usuarios] = await connection.query(
      'SELECT COUNT(*) as total FROM usuarios_movil'
    );

    // Verificar líneas móviles
    const [lineas] = await connection.query(
      'SELECT COUNT(*) as total FROM lineas_movil'
    );

    // Verificar cupos
    const [cupos] = await connection.query(
      'SELECT COUNT(*) as total FROM cupos'
    );

    // Verificar usuarios web
    const [users] = await connection.query(
      'SELECT COUNT(*) as total FROM users'
    );

    logSuccess(`Usuarios móviles: ${usuarios[0].total}`);
    logSuccess(`Líneas móviles: ${lineas[0].total}`);
    logSuccess(`Cupos: ${cupos[0].total}`);
    logSuccess(`Usuarios web: ${users[0].total}`);

    // Mostrar algunos ejemplos
    const [ejemplos] = await connection.query(`
            SELECT 
                u.nombre, 
                l.numero_movil, 
                l.plataforma,
                c.saldo, 
                c.datos
            FROM usuarios_movil u
            LEFT JOIN lineas_movil l ON u.id = l.usuario_id
            LEFT JOIN cupos c ON l.id = c.linea_id
            WHERE l.activa = TRUE
            ORDER BY u.nombre, l.plataforma
            LIMIT 10
        `);

    log('\n📱 Ejemplos de usuarios con líneas creadas:');
    ejemplos.forEach(user => {
      const saldo = user.saldo ? `Bs. ${user.saldo}` : 'Sin cupo';
      const datos = user.datos ? `${user.datos}MB` : 'Sin cupo';
      const plataforma = user.plataforma || 'Sin línea';
      log(
        `   ${user.nombre} (${user.numero_movil}) - ${plataforma} - Saldo: ${saldo} - Datos: ${datos}`
      );
    });

    // Mostrar usuarios con múltiples líneas
    const [multiplesLineas] = await connection.query(`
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
            ORDER BY u.nombre
        `);

    if (multiplesLineas.length > 0) {
      log('\n👥 Usuarios con múltiples líneas (prepago y postpago):');
      multiplesLineas.forEach(user => {
        log(
          `   ${user.nombre} (${user.mail}) - ${user.total_lineas} líneas: ${user.lineas}`
        );
      });
    }

    await connection.end();
  } catch (error) {
    logError(`Error verificando datos: ${error.message}`);
    throw error;
  }
}

/**
 * Función principal
 */
async function main() {
  log(
    `${colors.bright}${colors.blue}🚀 Configuración de Base de Datos - API Movistar${colors.reset}`
  );
  log(`${colors.cyan}Esquema Simplificado: Usuarios + Cupos${colors.reset}`);
  log(
    `${colors.cyan}================================================${colors.reset}`
  );

  try {
    // Verificar conexión
    const connected = await testConnection();
    if (!connected) {
      process.exit(1);
    }

    // Inicializar base de datos
    await initializeDatabase();

    // Verificar datos
    await verifyData();

    log(
      `\n${colors.bright}${colors.green}🎉 ¡Configuración completada exitosamente!${colors.reset}`
    );
    log('\n📊 Esquema creado:');
    log('   • usuarios_movil: id, nombre, mail, numero_movil');
    log('   • cupos: id, numero_movil, saldo, datos, plataforma');
    log('   • Formato números: 0424xxxxxxx (prepago), 0414xxxxxxx (postpago)');
    log('\n📋 Próximos pasos:');
    log('   1. Inicia la aplicación: npm start');
    log('   2. Visita la documentación: http://localhost:3000/api-docs');
    log(
      '   3. Prueba el health check: http://localhost:3000/api/mobile/health'
    );
  } catch (error) {
    logError(`\n💥 Error durante la configuración: ${error.message}`);
    process.exit(1);
  }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  main();
}

module.exports = {
  testConnection,
  initializeDatabase,
  verifyData,
};
