/**
 * @swagger
 * /api/mobile/health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Verificar estado de la API
 *     description: Endpoint para verificar que la API móvil esté funcionando correctamente
 *     responses:
 *       200:
 *         description: API funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Health'
 *             example:
 *               success: true
 *               message: "API Móvil funcionando correctamente"
 *               timestamp: "2025-09-04T15:30:00.000Z"
 *               version: "1.0.0"
 *               endpoints:
 *                 usuarios:
 *                   "GET /usuarios/:numero_movil": "Obtener usuario por número"
 *                   "POST /usuarios": "Registrar nuevo usuario"
 *                   "GET /usuarios": "Buscar usuarios con filtros"
 *                 cupos:
 *                   "POST /usuarios/:numero_movil/recarga": "Realizar recarga"
 *                   "GET /usuarios/:numero_movil/historial": "Obtener historial"
 *                 estadisticas:
 *                   "GET /estadisticas": "Estadísticas generales"
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
