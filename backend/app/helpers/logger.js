/**
 * Proporciona logging consistente
 */

const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
    this.logLevel =
      process.env.LOG_LEVEL || (this.isDevelopment ? 'debug' : 'info');
    this.logDir = path.join(__dirname, '../../logs');

    // Crear directorio de logs si no existe
    this.ensureLogDirectory();

    // Configurar niveles de log
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3,
    };
  }

  /**
   * Crear directorio
   */
  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  /**
   * Verificar si el nivel de log está habilitado
   * @param {string} level - Nivel de log
   * @returns {boolean} true si está habilitado
   */
  isLevelEnabled(level) {
    return this.levels[level] <= this.levels[this.logLevel];
  }

  /**
   * Formatear timestamp
   * @returns {string} Timestamp formateado
   */
  getTimestamp() {
    return new Date().toISOString();
  }

  /**
   * Crear entrada de log estructurada
   * @param {string} level - Nivel de log
   * @param {string} message - Mensaje principal
   * @param {Object} meta - Metadatos adicionales
   * @returns {Object} Entrada de log estructurada
   */
  createLogEntry(level, message, meta = {}) {
    return {
      timestamp: this.getTimestamp(),
      level: level.toUpperCase(),
      message,
      ...meta,
      environment: process.env.NODE_ENV || 'development',
      service: 'movistar-api',
    };
  }

  /**
   * Escribir log a consola
   * @param {Object} logEntry - Entrada de log
   */
  writeToConsole(logEntry) {
    const { timestamp, level, message, ...meta } = logEntry;

    if (this.isDevelopment) {
      // En desarrollo, formato más legible
      console.log(
        `[${timestamp}] ${level}: ${message}`,
        Object.keys(meta).length > 0 ? meta : ''
      );
    } else {
      // En producción, formato JSON
      console.log(JSON.stringify(logEntry));
    }
  }

  /**
   * Escribir log a archivo
   * @param {Object} logEntry - Entrada de log
   */
  writeToFile(logEntry) {
    const { level } = logEntry;
    const filename = `${level}.log`;
    const filepath = path.join(this.logDir, filename);

    const logLine = JSON.stringify(logEntry) + '\n';

    fs.appendFile(filepath, logLine, err => {
      if (err) {
        console.error('Error escribiendo log a archivo:', err);
      }
    });
  }

  /**
   * Método base para logging
   * @param {string} level - Nivel de log
   * @param {string} message - Mensaje
   * @param {Object} meta - Metadatos
   */
  log(level, message, meta = {}) {
    if (!this.isLevelEnabled(level)) {
      return;
    }

    const logEntry = this.createLogEntry(level, message, meta);

    // Siempre escribir a consola
    this.writeToConsole(logEntry);

    // En producción, también escribir a archivo
    if (!this.isDevelopment) {
      this.writeToFile(logEntry);
    }
  }

  /**
   * Log de error
   * @param {string} message - Mensaje de error
   * @param {Object} meta - Metadatos adicionales
   */
  error(message, meta = {}) {
    this.log('error', message, meta);
  }

  /**
   * Log de advertencia
   * @param {string} message - Mensaje de advertencia
   * @param {Object} meta - Metadatos adicionales
   */
  warn(message, meta = {}) {
    this.log('warn', message, meta);
  }

  /**
   * Log de información
   * @param {string} message - Mensaje informativo
   * @param {Object} meta - Metadatos adicionales
   */
  info(message, meta = {}) {
    this.log('info', message, meta);
  }

  /**
   * Log de debug
   * @param {string} message - Mensaje de debug
   * @param {Object} meta - Metadatos adicionales
   */
  debug(message, meta = {}) {
    this.log('debug', message, meta);
  }

  /**
   * Log de request HTTP
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {number} responseTime - Tiempo de respuesta en ms
   */
  logRequest(req, res, responseTime) {
    const meta = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      contentLength: res.get('Content-Length'),
    };

    const level = res.statusCode >= 400 ? 'warn' : 'info';
    const message = `${req.method} ${req.originalUrl} - ${res.statusCode}`;

    this.log(level, message, meta);
  }

  /**
   * Log de error de base de datos
   * @param {Error} error - Error de base de datos
   * @param {string} operation - Operación que falló
   * @param {Object} context - Contexto adicional
   */
  logDatabaseError(error, operation, context = {}) {
    this.error(`Error de base de datos en ${operation}`, {
      error: {
        name: error.name,
        message: error.message,
        code: error.code,
      },
      operation,
      ...context,
    });
  }

  /**
   * Log de error de API
   * @param {Error} error - Error de API
   * @param {Object} req - Request object
   * @param {Object} context - Contexto adicional
   */
  logApiError(error, req, context = {}) {
    this.error(`Error en API: ${error.message}`, {
      error: {
        name: error.name,
        message: error.message,
        stack: this.isDevelopment ? error.stack : undefined,
      },
      request: {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
      },
      ...context,
    });
  }

  /**
   * Log de operación de negocio
   * @param {string} operation - Operación realizada
   * @param {Object} data - Datos relevantes
   * @param {string} userId - ID del usuario (opcional)
   */
  logBusinessOperation(operation, data = {}, userId = null) {
    this.info(`Operación de negocio: ${operation}`, {
      operation,
      userId,
      data: this.sanitizeData(data),
    });
  }

  /**
   * Sanitizar datos sensibles para logging
   * @param {Object} data - Datos a sanitizar
   * @returns {Object} Datos sanitizados
   */
  sanitizeData(data) {
    const sensitiveFields = ['password', 'token', 'secret', 'key', 'auth'];
    const sanitized = { ...data };

    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    }

    return sanitized;
  }
}

// Instancia singleton
const logger = new Logger();

module.exports = logger;
