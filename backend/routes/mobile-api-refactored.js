const express = require('express');
const router = express.Router();
const MobileApiControllerRefactored = require('../app/controllers/MobileApiControllerRefactored');
const {
  validateUserId,
  validateMobileNumber,
  validateUserData,
  validateCupoData,
  validateCupoId,
  validateLineaTipo,
  validatePagination,
  validateLineaNumber,
} = require('../app/middlewares/validation');

// Importar documentación de Swagger
require('../swagger/endpoints/health');
require('../swagger/endpoints/usuarios');
require('../swagger/endpoints/cupos');
require('../swagger/endpoints/estadisticas');

// Middleware para validar Content-Type JSON en POST/PUT
const requireJSON = (req, res, next) => {
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    if (!req.is('application/json')) {
      return res.status(400).json({
        success: false,
        message: 'Content-Type debe ser application/json',
      });
    }
  }
  next();
};

// Middleware para headers CORS específicos para móvil
const mobileApiCors = (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Mobile-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
};

// Aplicar middlewares
router.use(mobileApiCors);
router.use(requireJSON);

// ============================================
// RUTAS DE USUARIOS (ESTANDARIZADAS CON ID)
// ============================================

/**
 * @route GET /api/mobile/usuarios
 * @desc Buscar usuarios con filtros o listar todos
 * @query {string} q - Término de búsqueda (nombre, email)
 * @query {string} operadora - Filtrar por operadora (movistar)
 * @query {string} plataforma - Filtrar por plataforma (prepago, postpago)
 * @query {number} limit - Límite de resultados (default: 10)
 * @returns {Array} Lista de usuarios encontrados
 */
router.get(
  '/usuarios',
  validatePagination,
  MobileApiControllerRefactored.buscarUsuarios
);

/**
 * @route POST /api/mobile/usuarios
 * @desc Registrar nuevo usuario móvil
 * @body {string} nombre - Nombre completo del usuario
 * @body {string} mail - Email del usuario
 * @body {string} numero_prepago - Número prepago en formato 0424xxxxxxx (opcional)
 * @body {string} numero_postpago - Número postpago en formato 0424xxxxxxx (opcional)
 * @returns {Object} Usuario creado
 */
router.post(
  '/usuarios',
  validateUserData,
  validateLineaNumber,
  MobileApiControllerRefactored.registrarUsuario
);

/**
 * @route GET /api/mobile/usuarios/:id
 * @desc Obtener información completa de un usuario por ID
 * @param {number} id - ID del usuario
 * @returns {Object} Usuario con información básica y líneas
 */
router.get(
  '/usuarios/:id',
  validateUserId,
  MobileApiControllerRefactored.obtenerUsuario
);

/**
 * @route PUT /api/mobile/usuarios/:id
 * @desc Actualizar información de un usuario
 * @param {number} id - ID del usuario
 * @body {string} nombre - Nombre completo (opcional)
 * @body {string} mail - Email (opcional)
 * @returns {Object} Usuario actualizado
 */
router.put(
  '/usuarios/:id',
  validateUserId,
  validateUserData,
  MobileApiControllerRefactored.actualizarUsuario
);

/**
 * @route DELETE /api/mobile/usuarios/:id
 * @desc Eliminar/desactivar un usuario
 * @param {number} id - ID del usuario
 * @returns {Object} Confirmación de eliminación
 */
router.delete(
  '/usuarios/:id',
  validateUserId,
  MobileApiControllerRefactored.eliminarUsuario
);

// ============================================
// RUTAS DE LÍNEAS
// ============================================

/**
 * @route GET /api/mobile/usuarios/:id/lineas
 * @desc Obtener todas las líneas de un usuario
 * @param {number} id - ID del usuario
 * @returns {Array} Lista de líneas del usuario
 */
router.get(
  '/usuarios/:id/lineas',
  validateUserId,
  MobileApiControllerRefactored.obtenerLineas
);

/**
 * @route GET /api/mobile/usuarios/:id/lineas/prepago
 * @desc Obtener línea prepago de un usuario
 * @param {number} id - ID del usuario
 * @returns {Object} Línea prepago del usuario
 */
router.get(
  '/usuarios/:id/lineas/prepago',
  validateUserId,
  MobileApiControllerRefactored.obtenerLineaPrepago
);

/**
 * @route GET /api/mobile/usuarios/:id/lineas/postpago
 * @desc Obtener línea postpago de un usuario
 * @param {number} id - ID del usuario
 * @returns {Object} Línea postpago del usuario
 */
router.get(
  '/usuarios/:id/lineas/postpago',
  validateUserId,
  MobileApiControllerRefactored.obtenerLineaPostpago
);

/**
 * @route POST /api/mobile/usuarios/:id/lineas/prepago
 * @desc Agregar línea prepago a usuario existente
 * @param {number} id - ID del usuario
 * @body {string} numero_prepago - Número de línea prepago Movistar
 * @returns {Object} Confirmación de línea agregada
 */
router.post(
  '/usuarios/:id/lineas/prepago',
  validateUserId,
  validateLineaNumber,
  MobileApiControllerRefactored.agregarLineaPrepago
);

/**
 * @route POST /api/mobile/usuarios/:id/lineas/postpago
 * @desc Agregar línea postpago a usuario existente
 * @param {number} id - ID del usuario
 * @body {string} numero_postpago - Número de línea postpago Movistar
 * @returns {Object} Confirmación de línea agregada
 */
router.post(
  '/usuarios/:id/lineas/postpago',
  validateUserId,
  validateLineaNumber,
  MobileApiControllerRefactored.agregarLineaPostpago
);

// ============================================
// RUTAS DE CUPOS (recursos anidados)
// ============================================

/**
 * @route GET /api/mobile/usuarios/:id/cupos
 * @desc Obtener todos los cupos de un usuario (historial completo)
 * @param {number} id - ID del usuario
 * @query {number} limit - Límite de resultados por página (default: 10)
 * @query {number} offset - Offset para paginación (default: 0)
 * @query {string} estado - Filtrar por estado (activo, vencido, inactivo)
 * @returns {Object} Lista paginada de cupos
 */
router.get(
  '/usuarios/:id/cupos',
  validateUserId,
  validatePagination,
  MobileApiControllerRefactored.obtenerCupos
);

/**
 * @route POST /api/mobile/usuarios/:id/cupos
 * @desc Crear nuevo cupo (realizar recarga)
 * @param {number} id - ID del usuario
 * @body {number} saldo - Monto del saldo a recargar
 * @body {number} datos - Cantidad de datos en MB
 * @body {string} linea_tipo - Tipo de línea (prepago/postpago)
 * @body {string} observaciones - Observaciones opcionales
 * @returns {Object} Cupo creado
 */
router.post(
  '/usuarios/:id/cupos',
  validateUserId,
  validateCupoData,
  MobileApiControllerRefactored.crearCupo
);

/**
 * @route GET /api/mobile/usuarios/:id/cupos/activo
 * @desc Obtener solo el cupo activo del usuario
 * @param {number} id - ID del usuario
 * @returns {Object} Cupo activo o null
 */
router.get(
  '/usuarios/:id/cupos/activo',
  validateUserId,
  MobileApiControllerRefactored.obtenerCupoActivo
);

/**
 * @route GET /api/mobile/usuarios/:id/cupos/:cupo_id
 * @desc Obtener un cupo específico por ID
 * @param {number} id - ID del usuario
 * @param {number} cupo_id - ID del cupo
 * @returns {Object} Cupo específico
 */
router.get(
  '/usuarios/:id/cupos/:cupo_id',
  validateUserId,
  validateCupoId,
  MobileApiControllerRefactored.obtenerCupo
);

/**
 * @route PUT /api/mobile/usuarios/:id/cupos/:cupo_id
 * @desc Actualizar un cupo específico
 * @param {number} id - ID del usuario
 * @param {number} cupo_id - ID del cupo
 * @body {number} saldo - Nuevo saldo (opcional)
 * @body {number} datos - Nuevos datos (opcional)
 * @body {string} observaciones - Nuevas observaciones (opcional)
 * @returns {Object} Cupo actualizado
 */
router.put(
  '/usuarios/:id/cupos/:cupo_id',
  validateUserId,
  validateCupoId,
  validateCupoData,
  MobileApiControllerRefactored.actualizarCupo
);

/**
 * @route DELETE /api/mobile/usuarios/:id/cupos/:cupo_id
 * @desc Desactivar un cupo específico
 * @param {number} id - ID del usuario
 * @param {number} cupo_id - ID del cupo
 * @returns {Object} Confirmación de desactivación
 */
router.delete(
  '/usuarios/:id/cupos/:cupo_id',
  validateUserId,
  validateCupoId,
  MobileApiControllerRefactored.desactivarCupo
);

// ============================================
// RUTAS DE RECARGAS ESPECÍFICAS POR TIPO
// ============================================

/**
 * @route POST /api/mobile/usuarios/:id/recargar/:linea_tipo
 * @desc Realizar recarga específica por tipo de línea
 * @param {number} id - ID del usuario
 * @param {string} linea_tipo - Tipo de línea (prepago/postpago)
 * @body {number} saldo - Monto del saldo a recargar
 * @body {number} datos - Cantidad de datos en MB
 * @body {string} observaciones - Observaciones opcionales
 * @returns {Object} Cupo creado
 */
router.post(
  '/usuarios/:id/recargar/:linea_tipo',
  validateUserId,
  validateLineaTipo,
  validateCupoData,
  MobileApiControllerRefactored.recargarLineaEspecifica
);

/**
 * @route GET /api/mobile/usuarios/:id/historial/:linea_tipo
 * @desc Obtener historial de recargas de una línea específica
 * @param {number} id - ID del usuario
 * @param {string} linea_tipo - Tipo de línea (prepago/postpago)
 * @query {number} limit - Límite de resultados por página (default: 10)
 * @query {number} offset - Offset para paginación (default: 0)
 * @returns {Object} Historial paginado de cupos de la línea
 */
router.get(
  '/usuarios/:id/historial/:linea_tipo',
  validateUserId,
  validateLineaTipo,
  validatePagination,
  MobileApiControllerRefactored.obtenerHistorialLinea
);

// ============================================
// RUTAS DE ESTADÍSTICAS
// ============================================

/**
 * @route GET /api/mobile/estadisticas
 * @desc Obtener estadísticas generales del sistema
 * @returns {Object} Estadísticas de usuarios y cupos
 */
router.get('/estadisticas', MobileApiControllerRefactored.obtenerEstadisticas);

// ============================================
// RUTA DE SALUD DE LA API
// ============================================

/**
 * @route GET /api/mobile/health
 * @desc Verificar estado de la API móvil
 * @returns {Object} Estado de la API
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message:
      'API REST Movistar funcionando correctamente (Versión Refactorizada)',
    timestamp: new Date().toISOString(),
    version: '3.0.0',
    documentation: 'http://localhost:3000/api-docs',
    improvements: [
      'Estructura de datos unificada',
      'Parámetros de rutas estandarizados',
      'Validaciones centralizadas',
      'Manejo de errores consistente',
      'Formateo de respuestas estandarizado',
      'Documentación JSDoc completa',
      'Métodos más pequeños y enfocados',
    ],
    endpoints: {
      usuarios: {
        'GET /usuarios': 'Listar/buscar usuarios',
        'POST /usuarios': 'Crear nuevo usuario',
        'GET /usuarios/{id}': 'Obtener usuario específico',
        'PUT /usuarios/{id}': 'Actualizar usuario',
        'DELETE /usuarios/{id}': 'Eliminar usuario',
      },
      lineas: {
        'GET /usuarios/{id}/lineas': 'Obtener todas las líneas',
        'GET /usuarios/{id}/lineas/prepago': 'Obtener línea prepago',
        'GET /usuarios/{id}/lineas/postpago': 'Obtener línea postpago',
        'POST /usuarios/{id}/lineas/prepago': 'Agregar línea prepago',
        'POST /usuarios/{id}/lineas/postpago': 'Agregar línea postpago',
      },
      cupos: {
        'GET /usuarios/{id}/cupos': 'Obtener todos los cupos',
        'POST /usuarios/{id}/cupos': 'Crear cupo (recarga)',
        'GET /usuarios/{id}/cupos/activo': 'Obtener cupo activo',
        'GET /usuarios/{id}/cupos/{cupo_id}': 'Obtener cupo específico',
        'PUT /usuarios/{id}/cupos/{cupo_id}': 'Actualizar cupo',
        'DELETE /usuarios/{id}/cupos/{cupo_id}': 'Desactivar cupo',
      },
      recargas: {
        'POST /usuarios/{id}/recargar/{tipo}': 'Recargar línea específica',
        'GET /usuarios/{id}/historial/{tipo}': 'Historial línea específica',
      },
      estadisticas: {
        'GET /estadisticas': 'Estadísticas generales',
      },
      health: {
        'GET /health': 'Estado de la API',
      },
    },
  });
});

// ============================================
// MANEJO DE RUTAS NO ENCONTRADAS
// ============================================
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint no encontrado',
    requested_url: req.originalUrl,
    method: req.method,
    available_endpoints: [
      'GET /api/mobile/health',
      'GET /api/mobile/usuarios',
      'POST /api/mobile/usuarios',
      'GET /api/mobile/usuarios/{id}',
      'PUT /api/mobile/usuarios/{id}',
      'DELETE /api/mobile/usuarios/{id}',
      'GET /api/mobile/usuarios/{id}/lineas',
      'GET /api/mobile/usuarios/{id}/cupos',
      'POST /api/mobile/usuarios/{id}/cupos',
      'GET /api/mobile/estadisticas',
    ],
  });
});

module.exports = router;
