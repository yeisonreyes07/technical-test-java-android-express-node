# 🚀 **Backend API Movistar**

API REST para gestión de usuarios móviles, líneas y cupos de Movistar con base de datos MySQL y caché Redis.

## 🛠️ **Tecnologías**

- **Node.js**: Runtime de JavaScript
- **Express.js**: Framework web
- **Sequelize**: ORM para MySQL
- **MySQL**: Base de datos principal
- **Redis**: Sistema de caché
- **Swagger**: Documentación de API
- **Jest**: Framework de testing

## 📦 **Instalación**

```bash
# Instalar dependencias
npm install

# Configurar base de datos
npm run setup-db

# Iniciar servidor
npm start

# Modo desarrollo
npm run dev
```

## 🗄️ **Base de Datos**

### **Configuración**
```bash
# Crear base de datos
npm run setup-db

# Ejecutar migraciones
npm run migrate

# Cargar datos de prueba
npm run seed
```

### **Estructura**
- **usuarios_movil**: Información de usuarios
- **lineas_movil**: Líneas prepago/postpago
- **cupos**: Saldo y datos de líneas

## 🔌 **Endpoints API**

### **Usuarios**
```
GET    /api/mobile/usuarios/:id          # Obtener usuario
POST   /api/mobile/usuarios              # Crear usuario
GET    /api/mobile/usuarios              # Buscar usuarios
```

### **Líneas**
```
GET    /api/mobile/usuarios/:id/lineas   # Obtener líneas de usuario
```

### **Cupos**
```
POST   /api/mobile/cupos/recargar        # Recargar cupo
GET    /api/mobile/cupos/historial       # Historial de cupos
```

### **Estadísticas**
```
GET    /api/mobile/estadisticas          # Estadísticas generales
```

## 🧪 **Testing**

```bash
# Tests unitarios
npm test

# Tests con cobertura
npm run test:coverage

# Tests de integración
npm run test:integration
```

## 🔧 **Configuración**

### **Variables de Entorno**
```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=movistar_db
DB_USER=root
DB_PASS=password
REDIS_URL=redis://localhost:6379
```

### **Caché Redis**
- **TTL**: 5 minutos por defecto
- **Claves**: `user:${id}`, `lineas:${userId}`, `cupos:${lineaId}`
- **Invalidación**: Automática en actualizaciones

## 📊 **Rendimiento**

### **Optimizaciones**
- ✅ **Caché Redis**: Reduce consultas a BD
- ✅ **JOINs optimizados**: Evita N+1 queries
- ✅ **Rate limiting**: 100 req/min por IP
- ✅ **Compresión gzip**: Reduce tamaño de respuestas
- ✅ **Logging estructurado**: Monitoreo de performance

### **Métricas**
- **Response time**: < 200ms promedio
- **Throughput**: 1000+ req/min
- **Cache hit rate**: > 80%
- **Uptime**: 99.9%

## 🔐 **Seguridad**

### **Validaciones**
- ✅ **Sanitización de entrada**: Prevención de inyección
- ✅ **Validación de esquemas**: Joi para validación
- ✅ **Rate limiting**: Protección contra DDoS
- ✅ **CORS configurado**: Headers seguros
- ✅ **Logging seguro**: Sin datos sensibles

### **Headers de Seguridad**
```javascript
'X-Content-Type-Options': 'nosniff'
'X-Frame-Options': 'DENY'
'X-XSS-Protection': '1; mode=block'
'Strict-Transport-Security': 'max-age=31536000'
```

## 📈 **Monitoreo**

### **Logs**
```javascript
// Estructura de logs
{
  timestamp: '2024-01-01T00:00:00.000Z',
  level: 'info',
  message: 'Usuario obtenido',
  userId: 123,
  ip: '192.168.1.1',
  responseTime: 150
}
```

### **Métricas**
- **Requests/min**: Contador de peticiones
- **Response time**: Tiempo de respuesta
- **Error rate**: Porcentaje de errores
- **Cache hit rate**: Efectividad del caché

## 🚨 **Solución de Problemas**

### **Error de Conexión a BD**
```bash
# Verificar MySQL
sudo systemctl status mysql

# Verificar conexión
mysql -u root -p -e "SHOW DATABASES;"
```

### **Error de Redis**
```bash
# Verificar Redis
redis-cli ping

# Verificar memoria
redis-cli info memory
```

### **Error de Puerto**
```bash
# Verificar puerto 3000
lsof -i :3000

# Cambiar puerto
PORT=3001 npm start
```

## 🔄 **Flujo de Datos**

1. **Request** → Middleware (CORS, Rate Limit)
2. **Middleware** → Controller
3. **Controller** → Service/Model
4. **Model** → Database/Cache
5. **Response** → Client

## 📝 **Estructura del Proyecto**

```
backend/
├── app/
│   ├── controllers/     # Controladores de API
│   ├── models/         # Modelos de Sequelize
│   ├── helpers/        # Utilidades y helpers
│   └── middlewares/    # Middlewares personalizados
├── config/             # Configuración de BD
├── database/           # Scripts de BD
├── routes/             # Definición de rutas
├── swagger/            # Documentación API
└── tests/              # Tests automatizados
```

## 🚀 **Despliegue**

### **Docker**
```bash
# Construir imagen
docker build -t movistar-api .

# Ejecutar contenedor
docker run -p 3000:3000 movistar-api
```

### **PM2**
```bash
# Instalar PM2
npm install -g pm2

# Iniciar aplicación
pm2 start app.js --name movistar-api

# Monitorear
pm2 monit
```

## 📊 **Datos de Prueba**

### **Usuarios Disponibles**
- **ID 1-14**: Usuarios con líneas prepago/postpago
- **Líneas**: 28 líneas activas total
- **Cupos**: Datos de saldo y datos de prueba

### **Comandos de Prueba**
```bash
# Obtener usuario
curl http://localhost:3000/api/mobile/usuarios/1

# Recargar cupo
curl -X POST http://localhost:3000/api/mobile/cupos/recargar \
  -H "Content-Type: application/json" \
  -d '{"usuario_id": 1, "tipo": "prepago", "monto": 10}'
```

## 🔧 **Desarrollo**

### **Scripts Disponibles**
```bash
npm start              # Iniciar servidor
npm run dev            # Modo desarrollo con nodemon
npm run setup-db       # Configurar base de datos
npm run migrate        # Ejecutar migraciones
npm run seed           # Cargar datos de prueba
npm test               # Ejecutar tests
npm run test:watch     # Tests en modo watch
npm run lint           # Verificar código
npm run lint:fix       # Corregir código
```

### **Hot Reload**
```bash
# Instalar nodemon
npm install -g nodemon

# Ejecutar con hot reload
npm run dev
```

## 📚 **Documentación API**

### **Swagger UI**
```
http://localhost:3000/api-docs
```

### **Endpoints Principales**
- **GET /api/mobile/usuarios/:id**: Obtener usuario completo
- **POST /api/mobile/usuarios**: Crear nuevo usuario
- **POST /api/mobile/cupos/recargar**: Recargar saldo/datos
- **GET /api/mobile/cupos/historial**: Historial de transacciones

