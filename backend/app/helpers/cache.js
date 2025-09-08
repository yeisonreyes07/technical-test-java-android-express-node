/**
 * Sistema de caché en memoria para la API
 * Proporciona caché temporal para consultas frecuentes
 */

class MemoryCache {
  constructor() {
    this.cache = new Map();
    this.ttl = new Map(); // Time To Live
    this.defaultTTL = 5 * 60 * 1000; // 5 minutos por defecto
    this.maxSize = 1000; // Máximo 1000 entradas

    // Limpiar caché expirado cada minuto
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60 * 1000);
  }

  /**
   * Generar clave de caché
   * @param {string} prefix - Prefijo de la clave
   * @param {Object} params - Parámetros para la clave
   * @returns {string} Clave de caché
   */
  generateKey(prefix, params = {}) {
    const sortedParams = Object.keys(params)
      .sort()
      .map(key => `${key}:${params[key]}`)
      .join('|');

    return `${prefix}:${sortedParams}`;
  }

  /**
   * Obtener valor del caché
   * @param {string} key - Clave del caché
   * @returns {any} Valor del caché o null si no existe
   */
  get(key) {
    if (!this.cache.has(key)) {
      return null;
    }

    // Verificar si ha expirado
    if (this.isExpired(key)) {
      this.delete(key);
      return null;
    }

    return this.cache.get(key);
  }

  /**
   * Establecer valor en el caché
   * @param {string} key - Clave del caché
   * @param {any} value - Valor a almacenar
   * @param {number} ttl - Tiempo de vida en milisegundos
   */
  set(key, value, ttl = this.defaultTTL) {
    // Si el caché está lleno, eliminar la entrada más antigua
    if (this.cache.size >= this.maxSize) {
      this.evictOldest();
    }

    this.cache.set(key, value);
    this.ttl.set(key, Date.now() + ttl);
  }

  /**
   * Eliminar entrada del caché
   * @param {string} key - Clave a eliminar
   */
  delete(key) {
    this.cache.delete(key);
    this.ttl.delete(key);
  }

  /**
   * Verificar si una clave ha expirado
   * @param {string} key - Clave a verificar
   * @returns {boolean} true si ha expirado
   */
  isExpired(key) {
    const expiry = this.ttl.get(key);
    return expiry && Date.now() > expiry;
  }

  /**
   * Eliminar la entrada más antigua
   */
  evictOldest() {
    let oldestKey = null;
    let oldestTime = Date.now();

    for (const [key, expiry] of this.ttl.entries()) {
      if (expiry < oldestTime) {
        oldestTime = expiry;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.delete(oldestKey);
    }
  }

  /**
   * Limpiar entradas expiradas
   */
  cleanup() {
    const now = Date.now();
    const expiredKeys = [];

    for (const [key, expiry] of this.ttl.entries()) {
      if (now > expiry) {
        expiredKeys.push(key);
      }
    }

    expiredKeys.forEach(key => this.delete(key));
  }

  /**
   * Limpiar todo el caché
   */
  clear() {
    this.cache.clear();
    this.ttl.clear();
  }

  /**
   * Obtener estadísticas del caché
   * @returns {Object} Estadísticas del caché
   */
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: this.hitCount / (this.hitCount + this.missCount) || 0,
      hitCount: this.hitCount || 0,
      missCount: this.missCount || 0,
    };
  }

  /**
   * Incrementar contador de hits
   */
  incrementHits() {
    this.hitCount = (this.hitCount || 0) + 1;
  }

  /**
   * Incrementar contador de misses
   */
  incrementMisses() {
    this.missCount = (this.missCount || 0) + 1;
  }
}

class CacheService {
  constructor() {
    this.cache = new MemoryCache();
    this.isEnabled = process.env.CACHE_ENABLED !== 'false';
  }

  /**
   * Obtener datos del caché o ejecutar función
   * @param {string} key - Clave del caché
   * @param {Function} fetchFunction - Función para obtener datos si no están en caché
   * @param {number} ttl - Tiempo de vida en milisegundos
   * @returns {Promise<any>} Datos del caché o resultado de la función
   */
  async getOrSet(key, fetchFunction, ttl = 5 * 60 * 1000) {
    if (!this.isEnabled) {
      return await fetchFunction();
    }

    // Intentar obtener del caché
    const cached = this.cache.get(key);
    if (cached !== null) {
      this.cache.incrementHits();
      return cached;
    }

    // No está en caché, ejecutar función
    this.cache.incrementMisses();
    const result = await fetchFunction();

    // Almacenar en caché
    this.cache.set(key, result, ttl);

    return result;
  }

  /**
   * Invalidar caché por patrón
   * @param {string} pattern - Patrón de claves a invalidar
   */
  invalidatePattern(pattern) {
    if (!this.isEnabled) return;

    const regex = new RegExp(pattern);
    const keysToDelete = [];

    for (const key of this.cache.cache.keys()) {
      if (regex.test(key)) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => this.cache.delete(key));
  }

  /**
   * Invalidar caché de usuario específico
   * @param {number} userId - ID del usuario
   */
  invalidateUserCache(userId) {
    this.invalidatePattern(`user:${userId}:.*`);
    this.invalidatePattern(`.*:userId:${userId}:.*`);
  }

  /**
   * Invalidar caché de línea específica
   * @param {number} lineaId - ID de la línea
   */
  invalidateLineaCache(lineaId) {
    this.invalidatePattern(`linea:${lineaId}:.*`);
    this.invalidatePattern(`.*:lineaId:${lineaId}:.*`);
  }

  /**
   * Obtener estadísticas del caché
   * @returns {Object} Estadísticas del caché
   */
  getStats() {
    return {
      enabled: this.isEnabled,
      ...this.cache.getStats(),
    };
  }

  /**
   * Limpiar todo el caché
   */
  clear() {
    this.cache.clear();
  }
}

// Instancia singleton
const cacheService = new CacheService();

module.exports = cacheService;
