/**
 * @swagger
 * /api/mobile/usuarios/{numero_movil}:
 *   get:
 *     tags:
 *       - Usuarios
 *     summary: Obtener usuario por número móvil
 *     description: |
 *       Obtiene la información completa de un usuario incluyendo su cupo activo.
 *       También actualiza la última conexión del usuario.
 *     parameters:
 *       - name: numero_movil
 *         in: path
 *         required: true
 *         description: Número móvil Movistar (0414 o 0424 + 7 dígitos)
 *         schema:
 *           type: string
 *           pattern: '^0(414|424)[0-9]{7}$'
 *           example: "04241234567"
 *     responses:
 *       200:
 *         description: Usuario encontrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/UsuarioCompleto'
 *             example:
 *               success: true
 *               data:
 *                 usuario:
 *                   id: 1
 *                   nombre: "Carlos Rodríguez"
 *                   mail: "carlos.rodriguez@gmail.com"
 *                   numero_movil: "04241234567"
 *                   operadora: "Movistar"
 *                   fecha_registro: "2025-08-05T14:37:05.000Z"
 *                   ultima_conexion: "2025-09-04T15:30:00.000Z"
 *                 cupo_activo:
 *                   id: 1
 *                   saldo: 15.5
 *                   saldo_formateado: "Bs. 15.50"
 *                   datos: 1024
 *                   datos_formateados: "1.00 GB"
 *                   plataforma: "prepago"
 *                   fecha_recarga: "2025-09-01T14:37:05.000Z"
 *                   fecha_vencimiento: "2025-10-01"
 *                   estado: "Vigente"
 *                   dias_para_vencer: 27
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/mobile/usuarios:
 *   post:
 *     tags:
 *       - Usuarios
 *     summary: Registrar nuevo usuario móvil
 *     description: |
 *       Registra un nuevo usuario en el sistema. El número móvil y email deben ser únicos.
 *       Solo se aceptan números Movistar (0414 y 0424).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/NuevoUsuario'
 *           example:
 *             nombre: "María García"
 *             mail: "maria.garcia@gmail.com"
 *             numero_movil: "04141234567"
 *     responses:
 *       201:
 *         description: Usuario registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Usuario'
 *             example:
 *               success: true
 *               message: "Usuario registrado exitosamente"
 *               data:
 *                 id: 8
 *                 nombre: "María García"
 *                 mail: "maria.garcia@gmail.com"
 *                 numero_movil: "04141234567"
 *                 operadora: "Movistar"
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Error de validación"
 *               errors:
 *                 - "Formato de número móvil inválido. Solo se aceptan números Movistar: 0414xxxxxxx o 0424xxxxxxx"
 *       409:
 *         $ref: '#/components/responses/Conflict'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   get:
 *     tags:
 *       - Usuarios
 *     summary: Buscar usuarios con filtros
 *     description: |
 *       Busca usuarios aplicando filtros opcionales. Útil para encontrar usuarios por nombre,
 *       email, número o filtrar por operadora y plataforma.
 *     parameters:
 *       - name: q
 *         in: query
 *         description: Término de búsqueda (nombre, email o número móvil)
 *         schema:
 *           type: string
 *           example: "Carlos"
 *       - name: operadora
 *         in: query
 *         description: Filtrar por operadora (solo movistar disponible)
 *         schema:
 *           type: string
 *           enum: [movistar]
 *           example: "movistar"
 *       - name: plataforma
 *         in: query
 *         description: Filtrar por tipo de plataforma
 *         schema:
 *           type: string
 *           enum: [prepago, postpago]
 *           example: "prepago"
 *       - name: limit
 *         in: query
 *         description: Límite de resultados
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *           example: 10
 *     responses:
 *       200:
 *         description: Búsqueda exitosa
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
 *                         allOf:
 *                           - $ref: '#/components/schemas/Usuario'
 *                           - type: object
 *                             properties:
 *                               cupo_activo:
 *                                 type: object
 *                                 nullable: true
 *                                 properties:
 *                                   saldo:
 *                                     type: number
 *                                   datos:
 *                                     type: number
 *                                   plataforma:
 *                                     type: string
 *                                   estado:
 *                                     type: string
 *                     total_encontrados:
 *                       type: integer
 *             example:
 *               success: true
 *               data:
 *                 - id: 1
 *                   nombre: "Carlos Rodríguez"
 *                   mail: "carlos.rodriguez@gmail.com"
 *                   numero_movil: "04241234567"
 *                   operadora: "Movistar"
 *                   cupo_activo:
 *                     saldo: 15.5
 *                     datos: 1024
 *                     plataforma: "prepago"
 *                     estado: "Vigente"
 *               total_encontrados: 1
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
