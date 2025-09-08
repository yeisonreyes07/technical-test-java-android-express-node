/**
 * Tests para RateLimiter
 */

const rateLimiter = require('../../app/middlewares/rateLimiter');
const express = require('express');
const request = require('supertest');

describe('RateLimiter', () => {
  let app;

  beforeEach(() => {
    // Limpiar rate limiter antes de cada test
    rateLimiter.clear();

    // Crear aplicación Express para tests
    app = express();
    app.use(express.json());

    // Configurar rutas de prueba
    app.get('/test', rateLimiter.middleware('default'), (req, res) => {
      res.json({ success: true });
    });

    app.post('/auth', rateLimiter.middleware('auth'), (req, res) => {
      res.json({ success: true });
    });

    app.post('/create', rateLimiter.middleware('create'), (req, res) => {
      res.json({ success: true });
    });
  });

  describe('middleware', () => {
    test('debería permitir requests dentro del límite', async () => {
      const response = await request(app).get('/test').expect(200);

      expect(response.body.success).toBe(true);
      expect(response.headers['x-ratelimit-limit']).toBeDefined();
      expect(response.headers['x-ratelimit-remaining']).toBeDefined();
    });

    test('debería bloquear requests que excedan el límite', async () => {
      const config = rateLimiter.getConfig().default;

      // Hacer requests hasta el límite
      for (let i = 0; i < config.max; i++) {
        await request(app).get('/test').expect(200);
      }

      // El siguiente request debería ser bloqueado
      const response = await request(app).get('/test').expect(429);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Demasiadas solicitudes');
      expect(response.headers['retry-after']).toBeDefined();
    });

    test('debería usar límites específicos por tipo', async () => {
      const authConfig = rateLimiter.getConfig().auth;

      // Hacer requests hasta el límite de auth
      for (let i = 0; i < authConfig.max; i++) {
        await request(app).post('/auth').expect(200);
      }

      // El siguiente request debería ser bloqueado
      const response = await request(app).post('/auth').expect(429);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain(
        'Demasiados intentos de autenticación'
      );
    });

    test('debería incluir headers de rate limiting', async () => {
      const response = await request(app).get('/test').expect(200);

      expect(response.headers).toHaveProperty('x-ratelimit-limit');
      expect(response.headers).toHaveProperty('x-ratelimit-remaining');
      expect(response.headers).toHaveProperty('x-ratelimit-reset');
      expect(response.headers).toHaveProperty('x-ratelimit-window');
    });

    test('debería decrementar remaining en cada request', async () => {
      const config = rateLimiter.getConfig().default;

      const response1 = await request(app).get('/test').expect(200);
      const response2 = await request(app).get('/test').expect(200);

      const remaining1 = parseInt(response1.headers['x-ratelimit-remaining']);
      const remaining2 = parseInt(response2.headers['x-ratelimit-remaining']);

      expect(remaining2).toBe(remaining1 - 1);
    });
  });

  describe('getKey', () => {
    test('debería generar claves únicas por IP y tipo', () => {
      const req1 = { ip: '192.168.1.1' };
      const req2 = { ip: '192.168.1.2' };
      const req3 = { ip: '192.168.1.1', user: { id: 1 } };

      const key1 = rateLimiter.getKey(req1, 'default');
      const key2 = rateLimiter.getKey(req2, 'default');
      const key3 = rateLimiter.getKey(req3, 'default');

      expect(key1).not.toBe(key2);
      expect(key1).not.toBe(key3);
    });

    test('debería incluir tipo en la clave para endpoints específicos', () => {
      const req = { ip: '192.168.1.1' };

      const keyDefault = rateLimiter.getKey(req, 'default');
      const keyAuth = rateLimiter.getKey(req, 'auth');

      expect(keyDefault).not.toBe(keyAuth);
      expect(keyAuth).toContain('auth');
    });
  });

  describe('checkLimit', () => {
    test('debería permitir requests dentro del límite', () => {
      const config = rateLimiter.getConfig().default;
      const key = 'test-key';

      const result = rateLimiter.checkLimit(key, config);

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(config.max - 1);
      expect(result.retryAfter).toBe(0);
    });

    test('debería bloquear requests que excedan el límite', () => {
      const config = rateLimiter.getConfig().default;
      const key = 'test-key';

      // Llenar el límite
      for (let i = 0; i < config.max; i++) {
        rateLimiter.checkLimit(key, config);
      }

      // El siguiente debería ser bloqueado
      const result = rateLimiter.checkLimit(key, config);

      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
      expect(result.retryAfter).toBeGreaterThan(0);
    });
  });

  describe('cleanup', () => {
    test('debería limpiar entradas expiradas', () => {
      const config = rateLimiter.getConfig().default;
      const key = 'test-key';

      // Crear entrada
      rateLimiter.checkLimit(key, config);

      // Simular tiempo pasado
      const originalNow = Date.now;
      Date.now = jest.fn(() => originalNow() + config.windowMs + 1000);

      // Limpiar
      rateLimiter.cleanup();

      // Restaurar Date.now
      Date.now = originalNow;

      // Verificar que la entrada fue eliminada
      const result = rateLimiter.checkLimit(key, config);
      expect(result.allowed).toBe(true);
    });
  });

  describe('getStats', () => {
    test('debería retornar estadísticas del rate limiter', () => {
      const config = rateLimiter.getConfig().default;
      const key = 'test-key';

      // Crear algunas entradas
      rateLimiter.checkLimit(key, config);
      rateLimiter.checkLimit(key, config);

      const stats = rateLimiter.getStats();

      expect(stats).toHaveProperty('totalKeys');
      expect(stats).toHaveProperty('totalRequests');
      expect(stats).toHaveProperty('byType');
      expect(stats.totalRequests).toBe(2);
    });
  });
});
