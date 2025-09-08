/**
 * Sistema centralizado de manejo de errores
 * Sanitiza mensajes de error para producción y desarrollo
 */

class ErrorHandler {
  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  /**
   * Sanitizar mensaje de error para producción
   * @param {Error} error - Error original
   * @param {string} defaultMessage - Mensaje por defecto
   * @returns {string} Mensaje sanitizado
   */
  sanitizeErrorMessage(error, defaultMessage = 'Error interno del servidor') {
    if (this.isDevelopment) {
      return error.message || defaultMessage;
    }

    // En producción, solo mostrar mensajes seguros
    const safeMessages = {
      SequelizeValidationError: 'Datos de entrada inválidos',
      SequelizeUniqueConstraintError: 'El recurso ya existe',
      SequelizeForeignKeyConstraintError: 'Referencia inválida',
      SequelizeDatabaseError: 'Error de base de datos',
      SequelizeConnectionError: 'Error de conexión',
      SequelizeTimeoutError: 'Tiempo de espera agotado',
      ValidationError: 'Datos de entrada inválidos',
      UnauthorizedError: 'No autorizado',
      ForbiddenError: 'Acceso denegado',
      NotFoundError: 'Recurso no encontrado',
      BadRequestError: 'Solicitud inválida',
    };

    // Buscar mensaje seguro por tipo de error
    const errorType = error.name || error.constructor.name;
    if (safeMessages[errorType]) {
      return safeMessages[errorType];
    }

    // Si es un error de validación de Sequelize, extraer mensajes seguros
    if (error.name === 'SequelizeValidationError' && error.errors) {
      const validationErrors = error.errors.map(err => {
        const field = err.path || 'campo';
        const message = err.message || 'inválido';
        return `${field}: ${message}`;
      });
      return `Errores de validación: ${validationErrors.join(', ')}`;
    }

    // Mensaje por defecto para errores no reconocidos
    return defaultMessage;
  }

  /**
   * Obtener código de estado HTTP apropiado
   * @param {Error} error - Error original
   * @returns {number} Código de estado HTTP
   */
  getHttpStatusCode(error) {
    const statusCodes = {
      SequelizeValidationError: 400,
      SequelizeUniqueConstraintError: 409,
      SequelizeForeignKeyConstraintError: 400,
      SequelizeDatabaseError: 500,
      SequelizeConnectionError: 503,
      SequelizeTimeoutError: 408,
      ValidationError: 400,
      UnauthorizedError: 401,
      ForbiddenError: 403,
      NotFoundError: 404,
      BadRequestError: 400,
      CastError: 400,
      SyntaxError: 400,
    };

    return (
      statusCodes[error.name] || statusCodes[error.constructor.name] || 500
    );
  }

  /**
   * Crear respuesta de error estandarizada
   * @param {Error} error - Error original
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {string} customMessage - Mensaje personalizado opcional
   */
  handleError(error, req, res, customMessage = null) {
    const statusCode = this.getHttpStatusCode(error);
    const message = customMessage || this.sanitizeErrorMessage(error);

    // Log del error completo (solo en desarrollo o para logging interno)
    if (this.isDevelopment) {
      console.error('Error completo:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        url: req.originalUrl,
        method: req.method,
        timestamp: new Date().toISOString(),
      });
    } else {
      // En producción, log estructurado sin información sensible
      console.error('Error en API:', {
        type: error.name || 'UnknownError',
        statusCode,
        url: req.originalUrl,
        method: req.method,
        timestamp: new Date().toISOString(),
        userAgent: req.get('User-Agent'),
        ip: req.ip,
      });
    }

    // Respuesta estandarizada
    const errorResponse = {
      success: false,
      message,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      method: req.method,
    };

    // Agregar información adicional solo en desarrollo
    if (this.isDevelopment) {
      errorResponse.error = {
        name: error.name,
        message: error.message,
        stack: error.stack,
      };
    }

    res.status(statusCode).json(errorResponse);
  }

  /**
   * Middleware de manejo de errores para Express
   */
  middleware() {
    return (error, req, res, next) => {
      this.handleError(error, req, res);
    };
  }

  /**
   * Wrapper para funciones async que maneja errores automáticamente
   * @param {Function} fn - Función async
   * @returns {Function} Función envuelta con manejo de errores
   */
  asyncHandler(fn) {
    return (req, res, next) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }
}

// Instancia singleton
const errorHandler = new ErrorHandler();

module.exports = errorHandler;
