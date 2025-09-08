/**
 * Sistema de validación de entrada para la API
 * Valida y sanitiza datos de entrada antes de procesarlos
 */

const validator = require('validator');

class ValidationMiddleware {
  /**
   * Validar ID de usuario
   * @param {string} id - ID a validar
   * @returns {boolean} true si es válido
   */
  static isValidUserId(id) {
    return validator.isInt(String(id), { min: 1, max: 999999 });
  }

  /**
   * Validar email
   * @param {string} email - Email a validar
   * @returns {boolean} true si es válido
   */
  static isValidEmail(email) {
    return validator.isEmail(email) && email.length <= 255;
  }

  /**
   * Validar número móvil venezolano
   * @param {string} numero - Número a validar
   * @returns {boolean} true si es válido
   */
  static isValidMobileNumber(numero) {
    if (!numero || typeof numero !== 'string') return false;

    // Limpiar espacios y caracteres especiales
    const cleanNumber = numero.replace(/[\s\-\(\)]/g, '');

    // Validar formato: 0424xxxxxxx o 0414xxxxxxx
    const mobileRegex = /^0(424|414)[0-9]{7}$/;
    return mobileRegex.test(cleanNumber);
  }

  /**
   * Validar nombre
   * @param {string} nombre - Nombre a validar
   * @returns {boolean} true si es válido
   */
  static isValidName(nombre) {
    if (!nombre || typeof nombre !== 'string') return false;

    const trimmed = nombre.trim();
    return (
      trimmed.length >= 2 &&
      trimmed.length <= 100 &&
      validator.isAlpha(trimmed.replace(/\s/g, ''), 'es-ES')
    );
  }

  /**
   * Validar saldo
   * @param {number|string} saldo - Saldo a validar
   * @returns {boolean} true si es válido
   */
  static isValidSaldo(saldo) {
    const numSaldo = parseFloat(saldo);
    return !isNaN(numSaldo) && numSaldo >= 0 && numSaldo <= 999999.99;
  }

  /**
   * Validar datos en MB
   * @param {number|string} datos - Datos a validar
   * @returns {boolean} true si es válido
   */
  static isValidDatos(datos) {
    const numDatos = parseFloat(datos);
    return !isNaN(numDatos) && numDatos >= 0 && numDatos <= 999999.99;
  }

  /**
   * Validar plataforma
   * @param {string} plataforma - Plataforma a validar
   * @returns {boolean} true si es válido
   */
  static isValidPlataforma(plataforma) {
    return ['prepago', 'postpago'].includes(plataforma);
  }

  /**
   * Sanitizar string
   * @param {string} input - String a sanitizar
   * @returns {string} String sanitizado
   */
  static sanitizeString(input) {
    if (!input || typeof input !== 'string') return '';
    return validator.escape(input.trim());
  }

  /**
   * Middleware para validar datos de usuario
   */
  static validateUserData() {
    return (req, res, next) => {
      const errors = [];
      const { nombre, mail, numero_movil, numero_prepago, numero_postpago } =
        req.body;

      // Validar nombre
      if (nombre && !this.isValidName(nombre)) {
        errors.push(
          'Nombre debe tener entre 2 y 100 caracteres y contener solo letras'
        );
      }

      // Validar email
      if (mail && !this.isValidEmail(mail)) {
        errors.push('Email debe tener un formato válido');
      }

      // Validar números móviles
      if (numero_movil && !this.isValidMobileNumber(numero_movil)) {
        errors.push(
          'Número móvil debe tener formato 0424xxxxxxx o 0414xxxxxxx'
        );
      }

      if (numero_prepago && !this.isValidMobileNumber(numero_prepago)) {
        errors.push(
          'Número prepago debe tener formato 0424xxxxxxx o 0414xxxxxxx'
        );
      }

      if (numero_postpago && !this.isValidMobileNumber(numero_postpago)) {
        errors.push(
          'Número postpago debe tener formato 0424xxxxxxx o 0414xxxxxxx'
        );
      }

      // Verificar que al menos un número esté presente
      if (!numero_movil && !numero_prepago && !numero_postpago) {
        errors.push('Debe proporcionar al menos un número de línea');
      }

      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Errores de validación',
          errors,
        });
      }

      // Sanitizar datos
      if (nombre) req.body.nombre = this.sanitizeString(nombre);
      if (mail) req.body.mail = mail.toLowerCase().trim();
      if (numero_movil)
        req.body.numero_movil = numero_movil.replace(/[\s\-\(\)]/g, '');
      if (numero_prepago)
        req.body.numero_prepago = numero_prepago.replace(/[\s\-\(\)]/g, '');
      if (numero_postpago)
        req.body.numero_postpago = numero_postpago.replace(/[\s\-\(\)]/g, '');

      next();
    };
  }

  /**
   * Middleware para validar datos de cupo
   */
  static validateCupoData() {
    return (req, res, next) => {
      const errors = [];
      const { saldo, datos, plataforma, observaciones } = req.body;

      // Validar saldo
      if (saldo !== undefined && !this.isValidSaldo(saldo)) {
        errors.push('Saldo debe ser un número entre 0 y 999999.99');
      }

      // Validar datos
      if (datos !== undefined && !this.isValidDatos(datos)) {
        errors.push('Datos deben ser un número entre 0 y 999999.99');
      }

      // Validar plataforma
      if (plataforma && !this.isValidPlataforma(plataforma)) {
        errors.push('Plataforma debe ser "prepago" o "postpago"');
      }

      // Validar observaciones
      if (
        observaciones &&
        typeof observaciones === 'string' &&
        observaciones.length > 500
      ) {
        errors.push('Observaciones no pueden exceder 500 caracteres');
      }

      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Errores de validación',
          errors,
        });
      }

      // Sanitizar datos
      if (observaciones)
        req.body.observaciones = this.sanitizeString(observaciones);

      next();
    };
  }

  /**
   * Middleware para validar parámetros de ruta
   */
  static validateParams() {
    return (req, res, next) => {
      const errors = [];

      // Validar ID de usuario
      if (req.params.id && !this.isValidUserId(req.params.id)) {
        errors.push('ID de usuario debe ser un número entero válido');
      }

      // Validar número móvil
      if (req.params.numero && !this.isValidMobileNumber(req.params.numero)) {
        errors.push('Número móvil debe tener formato válido');
      }

      // Validar ID de cupo
      if (req.params.cupo_id && !this.isValidUserId(req.params.cupo_id)) {
        errors.push('ID de cupo debe ser un número entero válido');
      }

      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Parámetros inválidos',
          errors,
        });
      }

      next();
    };
  }

  /**
   * Middleware para validar query parameters
   */
  static validateQuery() {
    return (req, res, next) => {
      const errors = [];
      const { limit, offset, q } = req.query;

      // Validar limit
      if (
        limit &&
        (!validator.isInt(limit) ||
          parseInt(limit) < 1 ||
          parseInt(limit) > 100)
      ) {
        errors.push('Limit debe ser un número entre 1 y 100');
      }

      // Validar offset
      if (offset && (!validator.isInt(offset) || parseInt(offset) < 0)) {
        errors.push('Offset debe ser un número mayor o igual a 0');
      }

      // Validar query de búsqueda
      if (q && (typeof q !== 'string' || q.length > 100)) {
        errors.push('Query de búsqueda no puede exceder 100 caracteres');
      }

      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Parámetros de consulta inválidos',
          errors,
        });
      }

      // Sanitizar query de búsqueda
      if (q) req.query.q = this.sanitizeString(q);

      next();
    };
  }
}

module.exports = ValidationMiddleware;
