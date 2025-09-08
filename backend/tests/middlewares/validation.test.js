/**
 * Tests para ValidationMiddleware
 */

const ValidationMiddleware = require('../../app/middlewares/validation');

describe('ValidationMiddleware', () => {
  describe('isValidUserId', () => {
    test('debería validar IDs válidos', () => {
      expect(ValidationMiddleware.isValidUserId('1')).toBe(true);
      expect(ValidationMiddleware.isValidUserId('123')).toBe(true);
      expect(ValidationMiddleware.isValidUserId('999999')).toBe(true);
    });

    test('debería rechazar IDs inválidos', () => {
      expect(ValidationMiddleware.isValidUserId('0')).toBe(false);
      expect(ValidationMiddleware.isValidUserId('-1')).toBe(false);
      expect(ValidationMiddleware.isValidUserId('abc')).toBe(false);
      expect(ValidationMiddleware.isValidUserId('')).toBe(false);
      expect(ValidationMiddleware.isValidUserId(null)).toBe(false);
    });
  });

  describe('isValidEmail', () => {
    test('debería validar emails válidos', () => {
      expect(ValidationMiddleware.isValidEmail('test@example.com')).toBe(true);
      expect(ValidationMiddleware.isValidEmail('user.name@domain.co.uk')).toBe(
        true
      );
      expect(ValidationMiddleware.isValidEmail('test+tag@example.org')).toBe(
        true
      );
    });

    test('debería rechazar emails inválidos', () => {
      expect(ValidationMiddleware.isValidEmail('invalid-email')).toBe(false);
      expect(ValidationMiddleware.isValidEmail('@example.com')).toBe(false);
      expect(ValidationMiddleware.isValidEmail('test@')).toBe(false);
      expect(ValidationMiddleware.isValidEmail('')).toBe(false);
      expect(ValidationMiddleware.isValidEmail(null)).toBe(false);
    });

    test('debería rechazar emails muy largos', () => {
      const longEmail = 'a'.repeat(250) + '@example.com';
      expect(ValidationMiddleware.isValidEmail(longEmail)).toBe(false);
    });
  });

  describe('isValidMobileNumber', () => {
    test('debería validar números móviles válidos', () => {
      expect(ValidationMiddleware.isValidMobileNumber('04241000001')).toBe(
        true
      );
      expect(ValidationMiddleware.isValidMobileNumber('04141000001')).toBe(
        true
      );
      expect(ValidationMiddleware.isValidMobileNumber('0424 123 4567')).toBe(
        true
      );
      expect(ValidationMiddleware.isValidMobileNumber('0414-123-4567')).toBe(
        true
      );
    });

    test('debería rechazar números móviles inválidos', () => {
      expect(ValidationMiddleware.isValidMobileNumber('04231000001')).toBe(
        false
      ); // Prefijo inválido
      expect(ValidationMiddleware.isValidMobileNumber('0424100001')).toBe(
        false
      ); // Muy corto
      expect(ValidationMiddleware.isValidMobileNumber('042410000001')).toBe(
        false
      ); // Muy largo
      expect(ValidationMiddleware.isValidMobileNumber('')).toBe(false);
      expect(ValidationMiddleware.isValidMobileNumber(null)).toBe(false);
    });
  });

  describe('isValidName', () => {
    test('debería validar nombres válidos', () => {
      expect(ValidationMiddleware.isValidName('Juan')).toBe(true);
      expect(ValidationMiddleware.isValidName('María José')).toBe(true);
      expect(ValidationMiddleware.isValidName('José María')).toBe(true);
      expect(ValidationMiddleware.isValidName('Ana')).toBe(true);
    });

    test('debería rechazar nombres inválidos', () => {
      expect(ValidationMiddleware.isValidName('J')).toBe(false); // Muy corto
      expect(ValidationMiddleware.isValidName('A'.repeat(101))).toBe(false); // Muy largo
      expect(ValidationMiddleware.isValidName('Juan123')).toBe(false); // Contiene números
      expect(ValidationMiddleware.isValidName('')).toBe(false);
      expect(ValidationMiddleware.isValidName(null)).toBe(false);
    });
  });

  describe('isValidSaldo', () => {
    test('debería validar saldos válidos', () => {
      expect(ValidationMiddleware.isValidSaldo(0)).toBe(true);
      expect(ValidationMiddleware.isValidSaldo(15.5)).toBe(true);
      expect(ValidationMiddleware.isValidSaldo('25.00')).toBe(true);
      expect(ValidationMiddleware.isValidSaldo(999999.99)).toBe(true);
    });

    test('debería rechazar saldos inválidos', () => {
      expect(ValidationMiddleware.isValidSaldo(-10)).toBe(false); // Negativo
      expect(ValidationMiddleware.isValidSaldo(1000000)).toBe(false); // Muy alto
      expect(ValidationMiddleware.isValidSaldo('abc')).toBe(false); // No numérico
      expect(ValidationMiddleware.isValidSaldo(null)).toBe(false);
    });
  });

  describe('isValidDatos', () => {
    test('debería validar datos válidos', () => {
      expect(ValidationMiddleware.isValidDatos(0)).toBe(true);
      expect(ValidationMiddleware.isValidDatos(500)).toBe(true);
      expect(ValidationMiddleware.isValidDatos('1000.50')).toBe(true);
      expect(ValidationMiddleware.isValidDatos(999999.99)).toBe(true);
    });

    test('debería rechazar datos inválidos', () => {
      expect(ValidationMiddleware.isValidDatos(-100)).toBe(false); // Negativo
      expect(ValidationMiddleware.isValidDatos(1000000)).toBe(false); // Muy alto
      expect(ValidationMiddleware.isValidDatos('abc')).toBe(false); // No numérico
      expect(ValidationMiddleware.isValidDatos(null)).toBe(false);
    });
  });

  describe('isValidPlataforma', () => {
    test('debería validar plataformas válidas', () => {
      expect(ValidationMiddleware.isValidPlataforma('prepago')).toBe(true);
      expect(ValidationMiddleware.isValidPlataforma('postpago')).toBe(true);
    });

    test('debería rechazar plataformas inválidas', () => {
      expect(ValidationMiddleware.isValidPlataforma('prepagoo')).toBe(false);
      expect(ValidationMiddleware.isValidPlataforma('postpagoo')).toBe(false);
      expect(ValidationMiddleware.isValidPlataforma('')).toBe(false);
      expect(ValidationMiddleware.isValidPlataforma(null)).toBe(false);
    });
  });

  describe('sanitizeString', () => {
    test('debería sanitizar strings correctamente', () => {
      expect(ValidationMiddleware.sanitizeString('  Juan Pérez  ')).toBe(
        'Juan Pérez'
      );
      expect(
        ValidationMiddleware.sanitizeString('<script>alert("test")</script>')
      ).toBe('&lt;script&gt;alert(&quot;test&quot;)&lt;/script&gt;');
      expect(ValidationMiddleware.sanitizeString('')).toBe('');
      expect(ValidationMiddleware.sanitizeString(null)).toBe('');
    });
  });
});
