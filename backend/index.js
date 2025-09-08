const path = require('path');
const env = require('dotenv');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();

// Loading Routes
const mobileApiRoutes = require('./routes/mobile-api');
const { swaggerUi, specs } = require('./swagger/swaggerConfig');
const sequelize = require('./config/database');

env.config();

// CORS para permitir acceso desde cualquier origen
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// Body parsers para JSON y URL encoded
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Servir archivos estáticos (solo para Swagger si es necesario)
app.use(express.static(path.join(__dirname, 'public')));

// API móvil
app.use('/api/mobile', mobileApiRoutes);

// Swagger UI - Documentación de la API
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(specs, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'API REST Movistar - Documentación',
    swaggerOptions: {
      docExpansion: 'list',
      filter: true,
      showRequestDuration: true,
    },
  })
);

// Ruta raíz que redirige a la documentación
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 API REST Movistar v2.0',
    version: '2.0.0',
    documentation: 'http://localhost:3000/api-docs',
    endpoints: {
      usuarios: {
        'GET /api/mobile/usuarios': 'Listar/buscar usuarios',
        'POST /api/mobile/usuarios': 'Crear nuevo usuario',
        'GET /api/mobile/usuarios/{numero}': 'Obtener usuario específico',
        'PUT /api/mobile/usuarios/{numero}': 'Actualizar usuario',
        'DELETE /api/mobile/usuarios/{numero}': 'Eliminar usuario',
      },
      cupos: {
        'GET /api/mobile/usuarios/{numero}/cupos': 'Obtener todos los cupos',
        'POST /api/mobile/usuarios/{numero}/cupos': 'Crear cupo (recarga)',
        'GET /api/mobile/usuarios/{numero}/cupos/activo': 'Obtener cupo activo',
        'GET /api/mobile/usuarios/{numero}/cupos/historial':
          'Obtener historial',
        'GET /api/mobile/usuarios/{numero}/cupos/{id}':
          'Obtener cupo específico',
        'PUT /api/mobile/usuarios/{numero}/cupos/{id}': 'Actualizar cupo',
        'DELETE /api/mobile/usuarios/{numero}/cupos/{id}': 'Desactivar cupo',
      },
      estadisticas: {
        'GET /api/mobile/estadisticas': 'Estadísticas generales',
      },
      health: {
        'GET /api/mobile/health': 'Estado de la API',
      },
    },
    timestamp: new Date().toISOString(),
  });
});

// Middleware para rutas no encontradas (404)
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint no encontrado',
    error: `La ruta ${req.method} ${req.originalUrl} no existe`,
    documentation: 'http://localhost:3000/api-docs',
    availableEndpoints: [
      'GET /',
      'GET /api-docs',
      'GET /api/mobile/health',
      'GET /api/mobile/usuarios/:numero_movil',
      'POST /api/mobile/usuarios',
      'GET /api/mobile/usuarios',
      'POST /api/mobile/usuarios/:numero_movil/recarga',
      'GET /api/mobile/usuarios/:numero_movil/historial',
      'GET /api/mobile/estadisticas',
    ],
  });
});

// Importar sistema de manejo de errores
const errorHandler = require('./app/helpers/errorHandler');
const logger = require('./app/helpers/logger');

// Middleware global para manejo de errores
app.use(errorHandler.middleware());

// Inicializar servidor
const PORT = process.env.PORT || 3000;

sequelize
  .sync()
  .then(() => {
    app.listen(PORT, () => {
      console.log('🚀 API REST Movistar iniciada exitosamente');
      console.log(`📡 Servidor corriendo en puerto ${PORT}`);
      console.log('🌐 URLs disponibles:');
      console.log(`   📱 API REST:       http://localhost:${PORT}/`);
      console.log(`   🔗 Endpoints:      http://localhost:${PORT}/api/mobile`);
      console.log(`   📚 Swagger UI:     http://localhost:${PORT}/api-docs`);
      console.log(
        `   ❤️  Health Check:  http://localhost:${PORT}/api/mobile/health`
      );
      console.log('');
      console.log('✅ Base de datos conectada y modelos sincronizados');
    });
  })
  .catch(err => {
    console.error('❌ Error al inicializar la aplicación:', err);
    process.exit(1);
  });
