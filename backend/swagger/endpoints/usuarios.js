/**
 * @swagger
 * /api/mobile/usuarios/{id}:
 *   get:
 *     tags:
 *       - Usuarios
 *     summary: Obtener usuario por ID
 *     description: |
 *       Obtiene la información del usuario y sus líneas (prepago/postpago) con cupo activo.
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
 *         description: Usuario encontrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/UsuarioConLineas'
 *             example:
 *               success: true
 *               data:
 *                 id: 1
 *                 nombre: "Carlos Rodríguez"
 *                 mail: "carlos.rodriguez@gmail.com"
 *                 lineas:
 *                   - id: 1
 *                     numero_movil: "04241234567"
 *                     plataforma: "prepago"
 *                     activa: true
 *                     fecha_activacion: "2024-02-01T09:15:00.000Z"
 *                     cupo:
 *                       id: 1
 *                       saldo: 15.50
 *                       datos: 2.5
 *                       fecha_actualizacion: "2024-04-01T10:00:00.000Z"
 *                   - id: 2
 *                     numero_movil: "04141234567"
 *                     plataforma: "postpago"
 *                     activa: true
 *                     fecha_activacion: "2024-02-01T09:15:00.000Z"
 *                     cupo:
 *                       id: 2
 *                       saldo: 25.00
 *                       datos: 5.0
 *                       fecha_actualizacion: "2024-04-01T10:00:00.000Z"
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
 *             numero_prepago: "04241234568"
 *             numero_postpago: "04141234568"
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
 *                       $ref: '#/components/schemas/UsuarioConLineas'
 *             example:
 *               success: true
 *               message: "Usuario registrado exitosamente"
 *               data:
 *                 id: 8
 *                 nombre: "María García"
 *                 mail: "maria.garcia@gmail.com"
 *                 lineas:
 *                   - id: 21
 *                     numero_movil: "04241234568"
 *                     plataforma: "prepago"
 *                     activa: true
 *                     fecha_activacion: "2024-10-21T17:30:00.000Z"
 *                     cupo: null
 *                   - id: 22
 *                     numero_movil: "04141234568"
 *                     plataforma: "postpago"
 *                     activa: true
 *                     fecha_activacion: "2024-10-21T17:30:00.000Z"
 *                     cupo: null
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
 *                           - $ref: '#/components/schemas/UsuarioConLineas'
 *                     total_encontrados:
 *                       type: integer
 *             example:
 *               success: true
 *               data:
 *                 - id: 1
 *                   nombre: "Carlos Rodríguez"
 *                   mail: "carlos.rodriguez@gmail.com"
 *                   lineas:
 *                     - id: 1
 *                       numero_movil: "04241234567"
 *                       plataforma: "prepago"
 *                       activa: true
 *                       fecha_activacion: "2024-02-01T09:15:00.000Z"
 *                       cupo:
 *                         id: 1
 *                         saldo: 15.50
 *                         datos: 2.5
 *                         fecha_actualizacion: "2024-04-01T10:00:00.000Z"
 *                     - id: 2
 *                       numero_movil: "04141234567"
 *                       plataforma: "postpago"
 *                       activa: true
 *                       fecha_activacion: "2024-02-01T09:15:00.000Z"
 *                       cupo:
 *                         id: 2
 *                         saldo: 25.00
 *                         datos: 5.0
 *                         fecha_actualizacion: "2024-04-01T10:00:00.000Z"
 *               total_encontrados: 1
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
