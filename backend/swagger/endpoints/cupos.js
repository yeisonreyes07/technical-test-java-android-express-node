/**
 * @swagger
 * /api/mobile/usuarios/{numero_movil}/recarga:
 *   post:
 *     tags:
 *       - Cupos
 *     summary: Realizar recarga de cupo
 *     description: |
 *       Realiza una nueva recarga para un usuario. Automáticamente desactiva los cupos
 *       anteriores y crea uno nuevo activo. Para cupos prepago se asigna fecha de
 *       vencimiento (30 días), para postpago no hay vencimiento.
 *     parameters:
 *       - name: numero_movil
 *         in: path
 *         required: true
 *         description: Número móvil del usuario
 *         schema:
 *           type: string
 *           pattern: '^0(414|424)[0-9]{7}$'
 *           example: "04241234567"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/NuevaRecarga'
 *           examples:
 *             prepago:
 *               summary: Recarga prepago
 *               value:
 *                 saldo: 25.50
 *                 datos: 2048
 *                 plataforma: "prepago"
 *                 observaciones: "Recarga mensual"
 *             postpago:
 *               summary: Recarga postpago
 *               value:
 *                 saldo: 0
 *                 datos: 5120
 *                 plataforma: "postpago"
 *                 observaciones: "Plan postpago 5GB"
 *     responses:
 *       201:
 *         description: Recarga realizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Cupo'
 *             example:
 *               success: true
 *               message: "Recarga realizada exitosamente"
 *               data:
 *                 id: 15
 *                 saldo: 25.5
 *                 saldo_formateado: "Bs. 25.50"
 *                 datos: 2048
 *                 datos_formateados: "2.00 GB"
 *                 plataforma: "prepago"
 *                 fecha_recarga: "2025-09-04T15:30:00.000Z"
 *                 fecha_vencimiento: "2025-10-04"
 *                 estado: "Vigente"
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Saldo, datos y plataforma son requeridos"
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/mobile/usuarios/{numero_movil}/historial:
 *   get:
 *     tags:
 *       - Cupos
 *     summary: Obtener historial de cupos
 *     description: |
 *       Obtiene el historial completo de cupos de un usuario, incluyendo activos,
 *       vencidos e inactivos. Los resultados están ordenados por fecha de recarga
 *       (más reciente primero) y soportan paginación.
 *     parameters:
 *       - name: numero_movil
 *         in: path
 *         required: true
 *         description: Número móvil del usuario
 *         schema:
 *           type: string
 *           pattern: '^0(414|424)[0-9]{7}$'
 *           example: "04241234567"
 *       - name: limit
 *         in: query
 *         description: Límite de resultados por página
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *           example: 10
 *       - name: offset
 *         in: query
 *         description: Offset para paginación
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *           example: 0
 *     responses:
 *       200:
 *         description: Historial obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Historial'
 *             example:
 *               success: true
 *               data:
 *                 historial:
 *                   - id: 1
 *                     saldo: 15.5
 *                     saldo_formateado: "Bs. 15.50"
 *                     datos: 1024
 *                     datos_formateados: "1.00 GB"
 *                     plataforma: "prepago"
 *                     fecha_recarga: "2025-09-01T14:37:05.000Z"
 *                     fecha_vencimiento: "2025-10-01"
 *                     estado: "Vigente"
 *                     activo: true
 *                     observaciones: "Recarga mensual"
 *                   - id: 14
 *                     saldo: 20.0
 *                     saldo_formateado: "Bs. 20.00"
 *                     datos: 1024
 *                     datos_formateados: "1.00 GB"
 *                     plataforma: "prepago"
 *                     fecha_recarga: "2025-07-21T14:54:58.000Z"
 *                     fecha_vencimiento: "2025-08-20"
 *                     estado: "Vencido"
 *                     activo: false
 *                     observaciones: "Cupo vencido - recarga anterior"
 *                 total: 4
 *                 pagina_actual: 1
 *                 total_paginas: 1
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
