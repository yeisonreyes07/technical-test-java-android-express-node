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
 *               timestamp: "2025-10-21T17:30:00.000Z"
 *               version: "1.0.0"
 *               environment: "development"
 *               database: "connected"
 *               endpoints:
 *                 usuarios:
 *                   "GET /usuarios/{id}": "Obtener usuario por ID con líneas y cupos"
 *                   "POST /usuarios": "Registrar nuevo usuario"
 *                   "GET /usuarios": "Buscar usuarios con filtros"
 *                 lineas:
 *                   "GET /usuarios/{id}/lineas": "Obtener todas las líneas del usuario"
 *                   "GET /usuarios/{id}/lineas/prepago": "Obtener línea prepago con cupo"
 *                   "GET /usuarios/{id}/lineas/postpago": "Obtener línea postpago con cupo"
 *                 recargas:
 *                   "POST /usuarios/{id}/recargar/prepago": "Recargar línea prepago"
 *                   "POST /usuarios/{id}/recargar/postpago": "Recargar línea postpago"
 *                 estadisticas:
 *                   "GET /estadisticas": "Estadísticas generales"
 *               features:
 *                 - "Soporte para líneas prepago y postpago"
 *                 - "Gestión de cupos por línea"
 *                 - "Recargas automáticas"
 *                 - "Cache inteligente"
 *                 - "Logs detallados"
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
