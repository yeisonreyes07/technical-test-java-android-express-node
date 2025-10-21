/**
 * @swagger
 * /api/mobile/usuarios/{id}/lineas:
 *   get:
 *     tags:
 *       - Líneas
 *     summary: Obtener todas las líneas del usuario
 *     description: |
 *       Obtiene todas las líneas móviles (prepago y postpago) del usuario especificado.
 *       Incluye información del cupo activo para cada línea.
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del usuario
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: activa
 *         in: query
 *         description: Filtrar solo líneas activas
 *         schema:
 *           type: boolean
 *           default: true
 *           example: true
 *     responses:
 *       200:
 *         description: Líneas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/LineaConCupo'
 *             example:
 *               success: true
 *               data:
 *                 - id: 1
 *                   numero_movil: "04241234567"
 *                   plataforma: "prepago"
 *                   activa: true
 *                   fecha_activacion: "2024-02-01T09:15:00.000Z"
 *                   cupo:
 *                     id: 1
 *                     saldo: 15.50
 *                     datos: 2.5
 *                     fecha_actualizacion: "2024-04-01T10:00:00.000Z"
 *                 - id: 2
 *                   numero_movil: "04141234567"
 *                   plataforma: "postpago"
 *                   activa: true
 *                   fecha_activacion: "2024-02-01T09:15:00.000Z"
 *                   cupo:
 *                     id: 2
 *                     saldo: 25.00
 *                     datos: 5.0
 *                     fecha_actualizacion: "2024-04-01T10:00:00.000Z"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/mobile/usuarios/{id}/lineas/prepago:
 *   get:
 *     tags:
 *       - Líneas
 *     summary: Obtener línea prepago del usuario
 *     description: |
 *       Obtiene la línea prepago del usuario especificado con su cupo activo.
 *       Si el usuario no tiene línea prepago, devuelve un mensaje informativo.
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del usuario
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Línea prepago obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/LineaConCupo'
 *             example:
 *               success: true
 *               data:
 *                 id: 1
 *                 numero_movil: "04241234567"
 *                 plataforma: "prepago"
 *                 activa: true
 *                 fecha_activacion: "2024-02-01T09:15:00.000Z"
 *                 cupo:
 *                   id: 1
 *                   saldo: 15.50
 *                   datos: 2.5
 *                   fecha_actualizacion: "2024-04-01T10:00:00.000Z"
 *       404:
 *         description: Usuario no tiene línea prepago
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "El usuario no tiene línea prepago registrada"
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/mobile/usuarios/{id}/lineas/postpago:
 *   get:
 *     tags:
 *       - Líneas
 *     summary: Obtener línea postpago del usuario
 *     description: |
 *       Obtiene la línea postpago del usuario especificado con su cupo activo.
 *       Si el usuario no tiene línea postpago, devuelve un mensaje informativo.
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del usuario
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Línea postpago obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/LineaConCupo'
 *             example:
 *               success: true
 *               data:
 *                 id: 2
 *                 numero_movil: "04141234567"
 *                 plataforma: "postpago"
 *                 activa: true
 *                 fecha_activacion: "2024-02-01T09:15:00.000Z"
 *                 cupo:
 *                   id: 2
 *                   saldo: 25.00
 *                   datos: 5.0
 *                   fecha_actualizacion: "2024-04-01T10:00:00.000Z"
 *       404:
 *         description: Usuario no tiene línea postpago
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "El usuario no tiene línea postpago registrada"
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
