/**
 * Tests para MobileApiController
 */

const request = require('supertest');
const express = require('express');
const {
  setupTestDatabase,
  cleanupTestDatabase,
  createTestData,
} = require('../setup');
const MobileApiController = require('../../app/controllers/MobileApiController');

describe('MobileApiController', () => {
  let app;
  let testData;

  beforeAll(async () => {
    // Configurar base de datos de prueba
    await setupTestDatabase();

    // Crear aplicación Express para tests
    app = express();
    app.use(express.json());

    // Configurar rutas de prueba
    app.get('/usuarios/:id', MobileApiController.obtenerUsuario);
    app.post('/usuarios', MobileApiController.registrarUsuario);
    app.get('/usuarios/:id/lineas', MobileApiController.obtenerLineas);
    app.post('/usuarios/:numero/recargar', MobileApiController.recargarCupo);

    // Crear datos de prueba
    testData = await createTestData();
  });

  afterAll(async () => {
    await cleanupTestDatabase();
  });

  describe('obtenerUsuario', () => {
    test('debería obtener un usuario existente con sus líneas', async () => {
      const response = await request(app)
        .get(`/usuarios/${testData.usuario1.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.id).toBe(testData.usuario1.id);
      expect(response.body.data.nombre).toBe('Juan Pérez');
      expect(response.body.data.lineas).toBeDefined();
      expect(response.body.data.lineas.length).toBe(2);
    });

    test('debería retornar 404 para usuario inexistente', async () => {
      const response = await request(app).get('/usuarios/99999').expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Usuario no encontrado');
    });

    test('debería retornar 400 para ID inválido', async () => {
      const response = await request(app).get('/usuarios/invalid').expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain(
        'ID de usuario debe ser un número válido'
      );
    });
  });

  describe('registrarUsuario', () => {
    test('debería registrar un nuevo usuario correctamente', async () => {
      const nuevoUsuario = {
        nombre: 'Carlos López',
        mail: 'carlos.lopez@test.com',
        numero_movil: '04241000003',
      };

      const response = await request(app)
        .post('/usuarios')
        .send(nuevoUsuario)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.nombre).toBe('Carlos López');
      expect(response.body.data.mail).toBe('carlos.lopez@test.com');
    });

    test('debería retornar 400 para datos faltantes', async () => {
      const usuarioIncompleto = {
        nombre: 'Usuario Test',
        // Falta mail y numero_movil
      };

      const response = await request(app)
        .post('/usuarios')
        .send(usuarioIncompleto)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Errores de validación');
    });

    test('debería retornar 409 para email duplicado', async () => {
      const usuarioDuplicado = {
        nombre: 'Usuario Duplicado',
        mail: 'juan.perez@test.com', // Email ya existe
        numero_movil: '04241000004',
      };

      const response = await request(app)
        .post('/usuarios')
        .send(usuarioDuplicado)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain(
        'Email o número móvil ya registrado'
      );
    });
  });

  describe('obtenerLineas', () => {
    test('debería obtener líneas de un usuario existente', async () => {
      const response = await request(app)
        .get(`/usuarios/${testData.usuario1.id}/lineas`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(2);

      // Verificar que las líneas tienen la estructura correcta
      const linea = response.body.data[0];
      expect(linea).toHaveProperty('id');
      expect(linea).toHaveProperty('numero_movil');
      expect(linea).toHaveProperty('plataforma');
      expect(linea).toHaveProperty('activa');
    });

    test('debería retornar array vacío para usuario sin líneas', async () => {
      // Crear usuario sin líneas
      const { UsuarioMovil } = require('../../app/models');
      const usuarioSinLineas = await UsuarioMovil.create({
        nombre: 'Usuario Sin Líneas',
        mail: 'sin.lineas@test.com',
      });

      const response = await request(app)
        .get(`/usuarios/${usuarioSinLineas.id}/lineas`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.length).toBe(0);
    });
  });

  describe('recargarCupo', () => {
    test('debería realizar recarga correctamente', async () => {
      const recarga = {
        saldo: 20.0,
        datos: 1000.0,
        plataforma: 'prepago',
        observaciones: 'Recarga de prueba',
      };

      const response = await request(app)
        .post(`/usuarios/${testData.linea1.numero_movil}/recargar`)
        .send(recarga)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.saldo).toBe(20.0);
      expect(response.body.data.datos).toBe(1000.0);
    });

    test('debería retornar 404 para número inexistente', async () => {
      const recarga = {
        saldo: 20.0,
        datos: 1000.0,
        plataforma: 'prepago',
      };

      const response = await request(app)
        .post('/usuarios/04249999999/recargar')
        .send(recarga)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Usuario no encontrado');
    });

    test('debería retornar 400 para datos inválidos', async () => {
      const recargaInvalida = {
        saldo: -10.0, // Saldo negativo
        datos: 1000.0,
        plataforma: 'prepago',
      };

      const response = await request(app)
        .post(`/usuarios/${testData.linea1.numero_movil}/recargar`)
        .send(recargaInvalida)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Errores de validación');
    });
  });
});
