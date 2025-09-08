/**
 * Tests para el sistema de caché
 */

const cacheService = require('../../app/helpers/cache');

describe('CacheService', () => {
  beforeEach(() => {
    // Limpiar caché antes de cada test
    cacheService.clear();
  });

  describe('getOrSet', () => {
    test('debería ejecutar función y almacenar resultado en caché', async () => {
      const mockFunction = jest.fn().mockResolvedValue('test data');
      const key = 'test-key';

      const result = await cacheService.getOrSet(key, mockFunction);

      expect(result).toBe('test data');
      expect(mockFunction).toHaveBeenCalledTimes(1);
    });

    test('debería retornar datos del caché en segunda llamada', async () => {
      const mockFunction = jest.fn().mockResolvedValue('test data');
      const key = 'test-key';

      // Primera llamada
      await cacheService.getOrSet(key, mockFunction);

      // Segunda llamada
      const result = await cacheService.getOrSet(key, mockFunction);

      expect(result).toBe('test data');
      expect(mockFunction).toHaveBeenCalledTimes(1); // Solo se ejecutó una vez
    });

    test('debería manejar errores en la función', async () => {
      const mockFunction = jest.fn().mockRejectedValue(new Error('Test error'));
      const key = 'test-key';

      await expect(cacheService.getOrSet(key, mockFunction)).rejects.toThrow(
        'Test error'
      );
      expect(mockFunction).toHaveBeenCalledTimes(1);
    });

    test('debería usar TTL personalizado', async () => {
      const mockFunction = jest.fn().mockResolvedValue('test data');
      const key = 'test-key';
      const ttl = 100; // 100ms

      await cacheService.getOrSet(key, mockFunction, ttl);

      // Esperar que expire
      await new Promise(resolve => setTimeout(resolve, 150));

      // La función debería ejecutarse de nuevo
      await cacheService.getOrSet(key, mockFunction);
      expect(mockFunction).toHaveBeenCalledTimes(2);
    });
  });

  describe('invalidatePattern', () => {
    test('debería invalidar claves que coincidan con el patrón', async () => {
      const mockFunction = jest.fn().mockResolvedValue('test data');

      // Crear varias entradas
      await cacheService.getOrSet('user:1:profile', mockFunction);
      await cacheService.getOrSet('user:2:profile', mockFunction);
      await cacheService.getOrSet('linea:1:cupo', mockFunction);

      // Invalidar solo las de usuario
      cacheService.invalidatePattern('user:.*');

      // Verificar que las de usuario fueron invalidadas
      await cacheService.getOrSet('user:1:profile', mockFunction);
      await cacheService.getOrSet('linea:1:cupo', mockFunction);

      expect(mockFunction).toHaveBeenCalledTimes(4); // 2 iniciales + 1 de user:1 + 1 de linea:1
    });
  });

  describe('invalidateUserCache', () => {
    test('debería invalidar caché de usuario específico', async () => {
      const mockFunction = jest.fn().mockResolvedValue('test data');

      // Crear entradas para diferentes usuarios
      await cacheService.getOrSet('user:1:profile', mockFunction);
      await cacheService.getOrSet('user:2:profile', mockFunction);
      await cacheService.getOrSet('user:1:lineas', mockFunction);

      // Invalidar solo usuario 1
      cacheService.invalidateUserCache(1);

      // Verificar que solo las del usuario 1 fueron invalidadas
      await cacheService.getOrSet('user:1:profile', mockFunction);
      await cacheService.getOrSet('user:2:profile', mockFunction);

      expect(mockFunction).toHaveBeenCalledTimes(4); // 3 iniciales + 1 de user:1
    });
  });

  describe('invalidateLineaCache', () => {
    test('debería invalidar caché de línea específica', async () => {
      const mockFunction = jest.fn().mockResolvedValue('test data');

      // Crear entradas para diferentes líneas
      await cacheService.getOrSet('linea:1:cupo', mockFunction);
      await cacheService.getOrSet('linea:2:cupo', mockFunction);
      await cacheService.getOrSet('linea:1:saldo', mockFunction);

      // Invalidar solo línea 1
      cacheService.invalidateLineaCache(1);

      // Verificar que solo las de la línea 1 fueron invalidadas
      await cacheService.getOrSet('linea:1:cupo', mockFunction);
      await cacheService.getOrSet('linea:2:cupo', mockFunction);

      expect(mockFunction).toHaveBeenCalledTimes(4); // 3 iniciales + 1 de linea:1
    });
  });

  describe('getStats', () => {
    test('debería retornar estadísticas del caché', async () => {
      const mockFunction = jest.fn().mockResolvedValue('test data');

      // Crear algunas entradas
      await cacheService.getOrSet('key1', mockFunction);
      await cacheService.getOrSet('key2', mockFunction);

      const stats = cacheService.getStats();

      expect(stats).toHaveProperty('enabled');
      expect(stats).toHaveProperty('size');
      expect(stats).toHaveProperty('maxSize');
      expect(stats.size).toBe(2);
    });
  });

  describe('clear', () => {
    test('debería limpiar todo el caché', async () => {
      const mockFunction = jest.fn().mockResolvedValue('test data');

      // Crear algunas entradas
      await cacheService.getOrSet('key1', mockFunction);
      await cacheService.getOrSet('key2', mockFunction);

      // Limpiar caché
      cacheService.clear();

      // Verificar que las entradas fueron eliminadas
      await cacheService.getOrSet('key1', mockFunction);
      await cacheService.getOrSet('key2', mockFunction);

      expect(mockFunction).toHaveBeenCalledTimes(4); // 2 iniciales + 2 después de limpiar
    });
  });
});
