/**
 * Helper para formatear respuestas de la API de manera consistente
 */
class ResponseFormatter {
  /**
   * Formatea una respuesta exitosa
   * @param {Object} res - Objeto response de Express
   * @param {any} data - Datos a enviar
   * @param {string} message - Mensaje de éxito
   * @param {number} statusCode - Código de estado HTTP
   * @returns {Object} Respuesta formateada
   */
  static success(
    res,
    data = null,
    message = 'Operación exitosa',
    statusCode = 200
  ) {
    return res.status(statusCode).json({
      success: true,
      message: message,
      data: data,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Formatea una respuesta de error
   * @param {Object} res - Objeto response de Express
   * @param {string} message - Mensaje de error
   * @param {number} statusCode - Código de estado HTTP
   * @param {any} errors - Errores adicionales
   * @param {string} context - Contexto del error
   * @returns {Object} Respuesta formateada
   */
  static error(res, message, statusCode = 500, errors = null, context = null) {
    const response = {
      success: false,
      message: message,
      timestamp: new Date().toISOString(),
    };

    if (errors) response.errors = errors;
    if (context) response.context = context;

    return res.status(statusCode).json(response);
  }

  /**
   * Formatea datos de cupo de manera consistente
   * @param {Object} cupo - Objeto cupo de Sequelize
   * @returns {Object} Cupo formateado
   */
  static formatCupo(cupo) {
    if (!cupo) return null;

    return {
      id: cupo.id,
      saldo: parseFloat(cupo.saldo),
      saldo_formateado: cupo.formatearSaldo
        ? cupo.formatearSaldo()
        : `Bs. ${parseFloat(cupo.saldo).toFixed(2)}`,
      datos: parseFloat(cupo.datos),
      datos_formateados: cupo.formatearDatos
        ? cupo.formatearDatos()
        : `${parseFloat(cupo.datos).toFixed(0)} MB`,
      plataforma: cupo.plataforma,
      linea_tipo: cupo.linea_tipo,
      fecha_recarga: cupo.fecha_recarga,
      fecha_vencimiento: cupo.fecha_vencimiento,
      estado: cupo.getEstado ? cupo.getEstado() : 'activo',
      dias_para_vencer: cupo.diasParaVencer ? cupo.diasParaVencer() : null,
      activo: cupo.activo,
      observaciones: cupo.observaciones,
    };
  }

  /**
   * Formatea datos de línea de manera consistente
   * @param {Object} linea - Objeto línea de Sequelize
   * @returns {Object} Línea formateada
   */
  static formatLinea(linea) {
    if (!linea) return null;

    // Manejar tanto cupo (singular) como cupos (plural) para compatibilidad
    const cupo =
      linea.cupo ||
      (linea.cupos && linea.cupos.length > 0 ? linea.cupos[0] : null);

    return {
      id: linea.id,
      numero_movil: linea.numero_movil,
      plataforma: linea.plataforma,
      activa: linea.activa,
      fecha_activacion: linea.fecha_activacion,
      cupo: this.formatCupo(cupo),
    };
  }

  /**
   * Formatea datos de usuario de manera consistente
   * @param {Object} usuario - Objeto usuario de Sequelize
   * @param {Array} lineas - Array de líneas del usuario
   * @returns {Object} Usuario formateado
   */
  static formatUsuario(usuario, lineas = []) {
    if (!usuario) return null;

    return {
      id: usuario.id,
      nombre: usuario.nombre,
      mail: usuario.mail,
      lineas: lineas.map(linea => this.formatLinea(linea)),
    };
  }

  /**
   * Formatea respuesta paginada
   * @param {Array} items - Array de elementos
   * @param {number} total - Total de elementos
   * @param {number} limit - Límite por página
   * @param {number} offset - Offset actual
   * @param {Function} formatter - Función para formatear cada elemento
   * @returns {Object} Respuesta paginada
   */
  static formatPaginatedResponse(
    items,
    total,
    limit,
    offset,
    formatter = null
  ) {
    const formattedItems = formatter ? items.map(formatter) : items;

    return {
      items: formattedItems,
      pagination: {
        total: total,
        limit: limit,
        offset: offset,
        pagina_actual: Math.floor(offset / limit) + 1,
        total_paginas: Math.ceil(total / limit),
        tiene_siguiente: offset + limit < total,
        tiene_anterior: offset > 0,
      },
    };
  }
}

module.exports = ResponseFormatter;
