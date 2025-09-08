/**
 * Sistema de rate limiting para la API
 * Limita el número de requests por IP/usuario en un período de tiempo
 */

class RateLimiter {
  constructor() {
    this.requests = new Map();
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60 * 1000); // Limpiar cada minuto
  }

  /**
   * Configuraciones de rate limiting por endpoint
   */
  getConfig() {
    return {
      // Configuración general
      default: {
        windowMs: 15 * 60 * 1000, // 15 minutos
        max: 100, // máximo 100 requests por ventana
        message: 'Demasiadas solicitudes, intenta más tarde',
      },

      // Configuración para endpoints de autenticación
      auth: {
        windowMs: 15 * 60 * 1000, // 15 minutos
        max: 5, // máximo 5 intentos de login por ventana
        message: 'Demasiados intentos de autenticación, intenta más tarde',
      },

      // Configuración para endpoints de creación
      create: {
        windowMs: 60 * 1000, // 1 minuto
        max: 10, // máximo 10 creaciones por minuto
        message: 'Demasiadas creaciones, intenta más tarde',
      },

      // Configuración para endpoints de búsqueda
      search: {
        windowMs: 60 * 1000, // 1 minuto
        max: 30, // máximo 30 búsquedas por minuto
        message: 'Demasiadas búsquedas, intenta más tarde',
      },

      // Configuración para endpoints de recarga
      recharge: {
        windowMs: 60 * 1000, // 1 minuto
        max: 5, // máximo 5 recargas por minuto
        message: 'Demasiadas recargas, intenta más tarde',
      },
    };
  }

  /**
   * Obtener clave única para el rate limiting
   * @param {Object} req - Request object
   * @param {string} type - Tipo de rate limiting
   * @returns {string} Clave única
   */
  getKey(req, type = 'default') {
    const ip = req.ip || req.connection.remoteAddress;
    const userId = req.user?.id || 'anonymous';

    // Para endpoints específicos, usar IP + tipo
    if (type !== 'default') {
      return `${ip}:${type}`;
    }

    // Para endpoints generales, usar IP + userId si está disponible
    return `${ip}:${userId}`;
  }

  /**
   * Verificar si el request está dentro del límite
   * @param {string} key - Clave única
   * @param {Object} config - Configuración de rate limiting
   * @returns {Object} Resultado de la verificación
   */
  checkLimit(key, config) {
    const now = Date.now();
    const windowStart = now - config.windowMs;

    // Obtener requests existentes para esta clave
    let requests = this.requests.get(key) || [];

    // Filtrar requests dentro de la ventana de tiempo
    requests = requests.filter(timestamp => timestamp > windowStart);

    // Verificar si excede el límite
    if (requests.length >= config.max) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: Math.min(...requests) + config.windowMs,
        retryAfter: Math.ceil(
          (Math.min(...requests) + config.windowMs - now) / 1000
        ),
      };
    }

    // Agregar request actual
    requests.push(now);
    this.requests.set(key, requests);

    return {
      allowed: true,
      remaining: config.max - requests.length,
      resetTime: now + config.windowMs,
      retryAfter: 0,
    };
  }

  /**
   * Middleware de rate limiting
   * @param {string} type - Tipo de rate limiting
   * @returns {Function} Middleware function
   */
  middleware(type = 'default') {
    return (req, res, next) => {
      const config = this.getConfig()[type] || this.getConfig().default;
      const key = this.getKey(req, type);
      const result = this.checkLimit(key, config);

      // Agregar headers de rate limiting
      res.set({
        'X-RateLimit-Limit': config.max,
        'X-RateLimit-Remaining': result.remaining,
        'X-RateLimit-Reset': new Date(result.resetTime).toISOString(),
        'X-RateLimit-Window': config.windowMs / 1000,
      });

      if (!result.allowed) {
        res.set('Retry-After', result.retryAfter);
        return res.status(429).json({
          success: false,
          message: config.message,
          retryAfter: result.retryAfter,
          resetTime: new Date(result.resetTime).toISOString(),
        });
      }

      next();
    };
  }

  /**
   * Limpiar entradas expiradas
   */
  cleanup() {
    const now = Date.now();
    const configs = this.getConfig();

    for (const [key, requests] of this.requests.entries()) {
      // Determinar el tipo de rate limiting basado en la clave
      const type = key.includes(':') ? key.split(':')[1] : 'default';
      const config = configs[type] || configs.default;
      const windowStart = now - config.windowMs;

      // Filtrar requests dentro de la ventana
      const validRequests = requests.filter(
        timestamp => timestamp > windowStart
      );

      if (validRequests.length === 0) {
        this.requests.delete(key);
      } else {
        this.requests.set(key, validRequests);
      }
    }
  }

  /**
   * Obtener estadísticas de rate limiting
   * @returns {Object} Estadísticas
   */
  getStats() {
    const stats = {
      totalKeys: this.requests.size,
      totalRequests: 0,
      byType: {},
    };

    for (const [key, requests] of this.requests.entries()) {
      stats.totalRequests += requests.length;

      const type = key.includes(':') ? key.split(':')[1] : 'default';
      if (!stats.byType[type]) {
        stats.byType[type] = { keys: 0, requests: 0 };
      }
      stats.byType[type].keys++;
      stats.byType[type].requests += requests.length;
    }

    return stats;
  }

  /**
   * Limpiar todo el rate limiting
   */
  clear() {
    this.requests.clear();
  }
}

// Instancia singleton
const rateLimiter = new RateLimiter();

module.exports = rateLimiter;
