const express = require('express');
const router = express.Router();
const MobileApiController = require('../app/controllers/MobileApiController');
const ValidationMiddleware = require('../app/middlewares/validation');
const rateLimiter = require('../app/middlewares/rateLimiter');
const logger = require('../app/helpers/logger');

require('../swagger/endpoints/health');
require('../swagger/endpoints/usuarios');
require('../swagger/endpoints/cupos');
require('../swagger/endpoints/estadisticas');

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

router.use(mobileApiCors);
router.use(requireJSON);

router.use((req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const responseTime = Date.now() - startTime;
    logger.logRequest(req, res, responseTime);
  });

  next();
});

router.use(rateLimiter.middleware('default'));

/**
 * @route GET /api/mobile/usuarios
 * @desc Buscar usuarios con filtros o listar todos
 * @query {string} q - Término de búsqueda (nombre, email o número)
 * @query {string} operadora - Filtrar por operadora (movistar)
 * @query {string} plataforma - Filtrar por plataforma (prepago, postpago)
 * @query {number} limit - Límite de resultados (default: 10)
 * @returns {Array} Lista de usuarios encontrados
 */
router.get(
  '/usuarios',
  rateLimiter.middleware('search'),
  ValidationMiddleware.validateQuery(),
  MobileApiController.buscarUsuarios
);

/**
 * @route POST /api/mobile/usuarios
 * @desc Registrar nuevo usuario móvil
 * @body {string} nombre - Nombre completo del usuario
 * @body {string} mail - Email del usuario
 * @body {string} numero_movil - Número móvil en formato 0424xxxxxxx
 * @returns {Object} Usuario creado
 */
router.post(
  '/usuarios',
  rateLimiter.middleware('create'),
  ValidationMiddleware.validateUserData(),
  MobileApiController.registrarUsuario
);

/**
 * @route GET /api/mobile/usuarios/:id
 * @desc Obtener información completa de un usuario por ID
 * @param {number} id - ID del usuario
 * @returns {Object} Usuario con información básica y líneas
 */
router.get(
  '/usuarios/:id',
  ValidationMiddleware.validateParams(),
  MobileApiController.obtenerUsuario
);

/**
 * @route PUT /api/mobile/usuarios/:numero
 * @desc Actualizar información de un usuario
 * @param {string} numero - Número móvil en formato 0424xxxxxxx
 * @body {string} nombre - Nombre completo (opcional)
 * @body {string} mail - Email (opcional)
 * @returns {Object} Usuario actualizado
 */
router.put('/usuarios/:numero', MobileApiController.actualizarUsuario);

/**
 * @route DELETE /api/mobile/usuarios/:numero
 * @desc Eliminar/desactivar un usuario
 * @param {string} numero - Número móvil en formato 0424xxxxxxx
 * @returns {Object} Confirmación de eliminación
 */
router.delete('/usuarios/:numero', MobileApiController.eliminarUsuario);

// ============================================
// RUTAS DE CUPOS (recursos anidados)
// ============================================

/**
 * @route GET /api/mobile/usuarios/:numero/cupos
 * @desc Obtener todos los cupos de un usuario (historial completo)
 * @param {string} numero - Número móvil del usuario
 * @query {number} limit - Límite de resultados por página (default: 10)
 * @query {number} offset - Offset para paginación (default: 0)
 * @query {string} estado - Filtrar por estado (activo, vencido, inactivo)
 * @returns {Object} Lista paginada de cupos
 */
router.get('/usuarios/:numero/cupos', MobileApiController.obtenerCupos);

/**
 * @route POST /api/mobile/usuarios/:numero/cupos
 * @desc Crear nuevo cupo (realizar recarga)
 * @param {string} numero - Número móvil del usuario
 * @body {number} saldo - Monto del saldo a recargar
 * @body {number} datos - Cantidad de datos en MB
 * @body {string} plataforma - Tipo de plataforma (prepago/postpago)
 * @body {string} observaciones - Observaciones opcionales
 * @returns {Object} Cupo creado
 */
router.post('/usuarios/:numero/cupos', MobileApiController.crearCupo);

/**
 * @route GET /api/mobile/usuarios/:numero/cupos/activo
 * @desc Obtener solo el cupo activo del usuario
 * @param {string} numero - Número móvil del usuario
 * @returns {Object} Cupo activo o null
 */
router.get(
  '/usuarios/:numero/cupos/activo',
  MobileApiController.obtenerCupoActivo
);

/**
 * @route GET /api/mobile/usuarios/:numero/cupos/historial
 * @desc Obtener historial de cupos (alias para GET cupos)
 * @param {string} numero - Número móvil del usuario
 * @query {number} limit - Límite de resultados por página (default: 10)
 * @query {number} offset - Offset para paginación (default: 0)
 * @returns {Object} Historial paginado de cupos
 */
router.get(
  '/usuarios/:numero/cupos/historial',
  MobileApiController.obtenerHistorialCupos
);

/**
 * @route GET /api/mobile/usuarios/:numero/cupos/:cupo_id
 * @desc Obtener un cupo específico por ID
 * @param {string} numero - Número móvil del usuario
 * @param {number} cupo_id - ID del cupo
 * @returns {Object} Cupo específico
 */
router.get('/usuarios/:numero/cupos/:cupo_id', MobileApiController.obtenerCupo);

/**
 * @route PUT /api/mobile/usuarios/:numero/cupos/:cupo_id
 * @desc Actualizar un cupo específico
 * @param {string} numero - Número móvil del usuario
 * @param {number} cupo_id - ID del cupo
 * @body {number} saldo - Nuevo saldo (opcional)
 * @body {number} datos - Nuevos datos (opcional)
 * @body {string} observaciones - Nuevas observaciones (opcional)
 * @returns {Object} Cupo actualizado
 */
router.put(
  '/usuarios/:numero/cupos/:cupo_id',
  MobileApiController.actualizarCupo
);

/**
 * @route DELETE /api/mobile/usuarios/:numero/cupos/:cupo_id
 * @desc Desactivar un cupo específico
 * @param {string} numero - Número móvil del usuario
 * @param {number} cupo_id - ID del cupo
 * @returns {Object} Confirmación de desactivación
 */
router.delete(
  '/usuarios/:numero/cupos/:cupo_id',
  MobileApiController.desactivarCupo
);

// ============================================
// NUEVAS RUTAS PARA LÍNEAS (nueva estructura)
// ============================================

/**
 * @route GET /api/mobile/usuarios/:id/lineas
 * @desc Obtener todas las líneas de un usuario
 * @param {number} id - ID del usuario
 * @returns {Array} Lista de líneas del usuario
 */
router.get('/usuarios/:id/lineas', MobileApiController.obtenerLineas);

/**
 * @route GET /api/mobile/usuarios/:id/lineas/prepago
 * @desc Obtener línea prepago de un usuario
 * @param {number} id - ID del usuario
 * @returns {Object} Línea prepago del usuario
 */
router.get(
  '/usuarios/:id/lineas/prepago',
  MobileApiController.obtenerLineaPrepago
);

/**
 * @route GET /api/mobile/usuarios/:id/lineas/postpago
 * @desc Obtener línea postpago de un usuario
 * @param {number} id - ID del usuario
 * @returns {Object} Línea postpago del usuario
 */
router.get(
  '/usuarios/:id/lineas/postpago',
  MobileApiController.obtenerLineaPostpago
);

// ============================================
// RUTAS LEGACY PARA LÍNEAS PREPAGO/POSTPAGO
// ============================================

/**
 * @route GET /api/mobile/usuarios/:usuario_id/linea-prepago
 * @desc Obtener información de línea prepago específica de un usuario
 * @param {number} usuario_id - ID del usuario
 * @returns {Object} Información de línea prepago y cupo activo
 */
router.get(
  '/usuarios/:usuario_id/linea-prepago',
  MobileApiController.obtenerLineaPrepago
);

/**
 * @route GET /api/mobile/usuarios/:usuario_id/linea-postpago
 * @desc Obtener información de línea postpago específica de un usuario
 * @param {number} usuario_id - ID del usuario
 * @returns {Object} Información de línea postpago y cupo activo
 */
router.get(
  '/usuarios/:usuario_id/linea-postpago',
  MobileApiController.obtenerLineaPostpago
);

/**
 * @route POST /api/mobile/usuarios/:usuario_id/linea-prepago
 * @desc Agregar línea prepago a usuario existente
 * @param {number} usuario_id - ID del usuario
 * @body {string} numero_prepago - Número de línea prepago Movistar
 * @returns {Object} Confirmación de línea agregada
 */
router.post(
  '/usuarios/:usuario_id/linea-prepago',
  MobileApiController.agregarLineaPrepago
);

/**
 * @route POST /api/mobile/usuarios/:usuario_id/linea-postpago
 * @desc Agregar línea postpago a usuario existente
 * @param {number} usuario_id - ID del usuario
 * @body {string} numero_postpago - Número de línea postpago Movistar
 * @returns {Object} Confirmación de línea agregada
 */
router.post(
  '/usuarios/:usuario_id/linea-postpago',
  MobileApiController.agregarLineaPostpago
);

/**
 * @route POST /api/mobile/usuarios/:usuario_id/recargar/:linea_tipo
 * @desc Realizar recarga específica por tipo de línea
 * @param {number} usuario_id - ID del usuario
 * @param {string} linea_tipo - Tipo de línea (prepago/postpago)
 * @body {number} saldo - Monto del saldo a recargar
 * @body {number} datos - Cantidad de datos en MB
 * @body {string} observaciones - Observaciones opcionales
 * @returns {Object} Cupo creado
 */
router.post(
  '/usuarios/:usuario_id/recargar/:linea_tipo',
  MobileApiController.recargarLineaEspecifica
);

/**
 * @route GET /api/mobile/usuarios/:usuario_id/historial/:linea_tipo
 * @desc Obtener historial de recargas de una línea específica
 * @param {number} usuario_id - ID del usuario
 * @param {string} linea_tipo - Tipo de línea (prepago/postpago)
 * @query {number} limit - Límite de resultados por página (default: 10)
 * @query {number} offset - Offset para paginación (default: 0)
 * @returns {Object} Historial paginado de cupos de la línea
 */
router.get(
  '/usuarios/:usuario_id/historial/:linea_tipo',
  MobileApiController.obtenerHistorialLinea
);

// ============================================
// RUTAS DE ESTADÍSTICAS
// ============================================

/**
 * @route GET /api/mobile/estadisticas
 * @desc Obtener estadísticas generales del sistema
 * @returns {Object} Estadísticas de usuarios y cupos
 */
router.get('/estadisticas', MobileApiController.obtenerEstadisticas);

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
    message: 'API REST Movistar funcionando correctamente',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    documentation: 'http://localhost:3000/api-docs',
    endpoints: {
      usuarios: {
        'GET /usuarios': 'Listar/buscar usuarios',
        'POST /usuarios':
          'Crear nuevo usuario (con soporte para líneas separadas)',
        'GET /usuarios/{numero}': 'Obtener usuario específico',
        'PUT /usuarios/{numero}': 'Actualizar usuario',
        'DELETE /usuarios/{numero}': 'Eliminar usuario',
      },
      cupos: {
        'GET /usuarios/{numero}/cupos': 'Obtener todos los cupos',
        'POST /usuarios/{numero}/cupos': 'Crear cupo (recarga)',
        'GET /usuarios/{numero}/cupos/activo': 'Obtener cupo activo',
        'GET /usuarios/{numero}/cupos/historial': 'Obtener historial',
        'GET /usuarios/{numero}/cupos/{id}': 'Obtener cupo específico',
        'PUT /usuarios/{numero}/cupos/{id}': 'Actualizar cupo',
        'DELETE /usuarios/{numero}/cupos/{id}': 'Desactivar cupo',
      },
      lineas_prepago_postpago: {
        'GET /usuarios/{id}/linea-prepago': 'Obtener info línea prepago',
        'GET /usuarios/{id}/linea-postpago': 'Obtener info línea postpago',
        'POST /usuarios/{id}/linea-prepago': 'Agregar línea prepago',
        'POST /usuarios/{id}/linea-postpago': 'Agregar línea postpago',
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
      'GET /api/mobile/usuarios/:numero_movil',
      'POST /api/mobile/usuarios',
      'GET /api/mobile/usuarios',
      'POST /api/mobile/usuarios/:numero_movil/recarga',
      'GET /api/mobile/usuarios/:numero_movil/historial',
      'GET /api/mobile/estadisticas',
    ],
  });
});

module.exports = router;
