/**
 * Validadores comunes para la API
 */
class Validators {
  /**
   * Valida que un ID sea un número entero positivo
   * @param {any} id - ID a validar
   * @returns {boolean} True si es válido
   */
  static isValidId(id) {
    const numId = parseInt(id);
    return !isNaN(numId) && numId > 0 && Number.isInteger(numId);
  }

  /**
   * Valida que un número móvil tenga el formato correcto de Movistar
   * @param {string} numero - Número móvil a validar
   * @returns {boolean} True si es válido
   */
  static isValidMovistarNumber(numero) {
    if (!numero || typeof numero !== 'string') return false;
    const mobileRegex = /^0(414|424)[0-9]{7}$/;
    return mobileRegex.test(numero.replace(/\s/g, ''));
  }

  /**
   * Valida que un email tenga formato válido
   * @param {string} email - Email a validar
   * @returns {boolean} True si es válido
   */
  static isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Valida que un nombre tenga formato válido
   * @param {string} nombre - Nombre a validar
   * @returns {boolean} True si es válido
   */
  static isValidName(nombre) {
    if (!nombre || typeof nombre !== 'string') return false;
    const trimmed = nombre.trim();
    return trimmed.length >= 2 && trimmed.length <= 100;
  }

  /**
   * Valida que un saldo sea un número positivo
   * @param {any} saldo - Saldo a validar
   * @returns {boolean} True si es válido
   */
  static isValidSaldo(saldo) {
    const numSaldo = parseFloat(saldo);
    return !isNaN(numSaldo) && numSaldo >= 0;
  }

  /**
   * Valida que los datos sean un número positivo
   * @param {any} datos - Datos a validar
   * @returns {boolean} True si es válido
   */
  static isValidDatos(datos) {
    const numDatos = parseFloat(datos);
    return !isNaN(numDatos) && numDatos >= 0;
  }

  /**
   * Valida que una plataforma sea válida
   * @param {string} plataforma - Plataforma a validar
   * @returns {boolean} True si es válida
   */
  static isValidPlataforma(plataforma) {
    return plataforma === 'prepago' || plataforma === 'postpago';
  }

  /**
   * Valida parámetros de paginación
   * @param {any} limit - Límite de resultados
   * @param {any} offset - Offset para paginación
   * @returns {Object} Parámetros validados
   */
  static validatePagination(limit, offset) {
    const validLimit = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
    const validOffset = Math.max(parseInt(offset) || 0, 0);
    return { limit: validLimit, offset: validOffset };
  }

  /**
   * Valida que los campos requeridos estén presentes
   * @param {Object} data - Datos a validar
   * @param {Array} requiredFields - Campos requeridos
   * @returns {Object} Resultado de la validación
   */
  static validateRequiredFields(data, requiredFields) {
    const missing = [];
    for (const field of requiredFields) {
      if (
        data[field] === undefined ||
        data[field] === null ||
        data[field] === ''
      ) {
        missing.push(field);
      }
    }
    return {
      isValid: missing.length === 0,
      missingFields: missing,
    };
  }
}

module.exports = Validators;
