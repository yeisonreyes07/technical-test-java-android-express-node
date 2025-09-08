/**
 * @swagger
 * /api/mobile/estadisticas:
 *   get:
 *     tags:
 *       - Estadísticas
 *     summary: Obtener estadísticas generales
 *     description: |
 *       Obtiene estadísticas completas del sistema incluyendo información sobre
 *       usuarios, cupos por plataforma y cupos próximos a vencer. Útil para
 *       dashboards y reportes administrativos.
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Estadisticas'
 *             example:
 *               success: true
 *               data:
 *                 usuarios:
 *                   total: 7
 *                   por_operadora:
 *                     - operadora: "Movistar"
 *                       total: 7
 *                 cupos:
 *                   estadisticas_por_plataforma:
 *                     - plataforma: "prepago"
 *                       total_cupos: 12
 *                       saldo_total: 189.25
 *                       promedio_datos: 1376.00
 *                       cupos_activos: 5
 *                     - plataforma: "postpago"
 *                       total_cupos: 6
 *                       saldo_total: 0.00
 *                       promedio_datos: 5120.00
 *                       cupos_activos: 2
 *                   proximos_a_vencer: 2
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
