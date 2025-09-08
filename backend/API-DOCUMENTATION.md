# 📚 Documentación de la API Movistar

## 🚀 Descripción General

La API Movistar es un sistema REST para la gestión de usuarios móviles, líneas telefónicas y cupos de recarga. Proporciona endpoints para operaciones CRUD, búsquedas, recargas y estadísticas.

## 🔗 Base URL

```
http://localhost:3000/api/mobile
```

## 🔐 Autenticación

Actualmente la API no requiere autenticación, pero se recomienda implementar JWT o API Keys para producción.

## 📊 Rate Limiting

La API implementa rate limiting por IP y tipo de endpoint:

- **General**: 100 requests por 15 minutos
- **Autenticación**: 5 requests por 15 minutos
- **Creación**: 10 requests por minuto
- **Búsqueda**: 30 requests por minuto
- **Recarga**: 5 requests por minuto

### Headers de Rate Limiting

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 2024-01-01T12:00:00.000Z
X-RateLimit-Window: 900
```

## 🏗️ Estructura de Respuestas

### Respuesta Exitosa

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "responseTime": "45ms",
    "timestamp": "2024-01-01T12:00:00.000Z"
  }
}
```

### Respuesta de Error

```json
{
  "success": false,
  "message": "Mensaje de error sanitizado",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "path": "/api/mobile/usuarios",
  "method": "GET"
}
```

## 📋 Endpoints

### 👥 Usuarios

#### GET /usuarios
Buscar usuarios con filtros o listar todos.

**Query Parameters:**
- `q` (string, opcional): Término de búsqueda (nombre, email o número)
- `operadora` (string, opcional): Filtrar por operadora (movistar)
- `plataforma` (string, opcional): Filtrar por plataforma (prepago, postpago)
- `limit` (number, opcional): Límite de resultados (default: 10, max: 100)

**Ejemplo:**
```bash
GET /usuarios?q=Juan&plataforma=prepago&limit=5
```

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nombre": "Juan Pérez",
      "mail": "juan.perez@example.com",
      "lineas": [
        {
          "id": 1,
          "numero_movil": "04241000001",
          "plataforma": "prepago",
          "activa": true,
          "fecha_activacion": "2024-01-01T12:00:00.000Z",
          "cupo": {
            "id": 1,
            "saldo": 15.50,
            "datos": 500.00,
            "fecha_actualizacion": "2024-01-01T12:00:00.000Z"
          }
        }
      ]
    }
  ]
}
```

#### POST /usuarios
Registrar nuevo usuario móvil.

**Body:**
```json
{
  "nombre": "Juan Pérez",
  "mail": "juan.perez@example.com",
  "numero_movil": "04241000001"
}
```

**Validaciones:**
- `nombre`: 2-100 caracteres, solo letras y espacios
- `mail`: Formato de email válido, máximo 255 caracteres
- `numero_movil`: Formato 0424xxxxxxx o 0414xxxxxxx

#### GET /usuarios/:id
Obtener información completa de un usuario por ID.

**Parámetros:**
- `id` (number): ID del usuario

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Juan Pérez",
    "mail": "juan.perez@example.com",
    "lineas": [
      {
        "id": 1,
        "numero_movil": "04241000001",
        "plataforma": "prepago",
        "activa": true,
        "fecha_activacion": "2024-01-01T12:00:00.000Z",
        "cupo": {
          "id": 1,
          "saldo": 15.50,
          "datos": 500.00,
          "fecha_actualizacion": "2024-01-01T12:00:00.000Z"
        }
      }
    ]
  }
}
```

#### PUT /usuarios/:numero
Actualizar información de un usuario.

**Parámetros:**
- `numero` (string): Número móvil en formato 0424xxxxxxx

**Body:**
```json
{
  "nombre": "Juan Carlos Pérez",
  "mail": "juan.carlos.perez@example.com"
}
```

#### DELETE /usuarios/:numero
Eliminar usuario y sus líneas asociadas.

**Parámetros:**
- `numero` (string): Número móvil en formato 0424xxxxxxx

### 📱 Líneas Móviles

#### GET /usuarios/:id/lineas
Obtener todas las líneas de un usuario.

**Parámetros:**
- `id` (number): ID del usuario

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "numero_movil": "04241000001",
      "plataforma": "prepago",
      "activa": true,
      "fecha_activacion": "2024-01-01T12:00:00.000Z",
      "cupo": {
        "id": 1,
        "saldo": 15.50,
        "datos": 500.00,
        "fecha_actualizacion": "2024-01-01T12:00:00.000Z"
      }
    }
  ]
}
```

#### POST /usuarios/:numero/lineas
Agregar nueva línea a un usuario.

**Parámetros:**
- `numero` (string): Número móvil del usuario

**Body:**
```json
{
  "numero_movil": "04141000001",
  "plataforma": "postpago"
}
```

### 💰 Cupos y Recargas

#### GET /usuarios/:numero/cupos
Obtener historial de cupos de una línea.

**Parámetros:**
- `numero` (string): Número móvil en formato 0424xxxxxxx

**Query Parameters:**
- `limit` (number, opcional): Límite de resultados (default: 10, max: 100)
- `offset` (number, opcional): Offset para paginación (default: 0)

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "saldo": 15.50,
      "datos": 500.00,
      "fecha_recarga": "2024-01-01T12:00:00.000Z",
      "fecha_vencimiento": "2024-01-26T12:00:00.000Z",
      "activo": true,
      "observaciones": "Recarga inicial"
    }
  ],
  "pagination": {
    "total": 1,
    "limit": 10,
    "offset": 0,
    "hasMore": false
  }
}
```

#### POST /usuarios/:numero/recargar
Realizar recarga de saldo y datos.

**Parámetros:**
- `numero` (string): Número móvil en formato 0424xxxxxxx

**Body:**
```json
{
  "saldo": 20.00,
  "datos": 1000.00,
  "plataforma": "prepago",
  "observaciones": "Recarga de prueba"
}
```

**Validaciones:**
- `saldo`: Número entre 0 y 999999.99
- `datos`: Número entre 0 y 999999.99
- `plataforma`: "prepago" o "postpago"
- `observaciones`: Máximo 500 caracteres

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "id": 2,
    "saldo": 20.00,
    "datos": 1000.00,
    "fecha_recarga": "2024-01-01T12:00:00.000Z",
    "fecha_vencimiento": "2024-01-26T12:00:00.000Z",
    "activo": true,
    "observaciones": "Recarga de prueba"
  }
}
```

### 📊 Estadísticas

#### GET /estadisticas
Obtener estadísticas generales del sistema.

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "usuarios": {
      "total": 150,
      "activos": 145,
      "inactivos": 5
    },
    "lineas": {
      "total": 200,
      "prepago": 120,
      "postpago": 80,
      "activas": 195,
      "inactivas": 5
    },
    "cupos": {
      "total": 500,
      "activos": 450,
      "vencidos": 25,
      "por_vencer": 15,
      "saldo_total": 12500.50,
      "datos_total": 250000.00
    },
    "recargas": {
      "hoy": 25,
      "esta_semana": 150,
      "este_mes": 600
    }
  }
}
```

#### GET /estadisticas/plataforma/:plataforma
Obtener estadísticas por plataforma.

**Parámetros:**
- `plataforma` (string): "prepago" o "postpago"

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "plataforma": "prepago",
    "usuarios": 120,
    "lineas": 120,
    "cupos_activos": 300,
    "saldo_total": 7500.25,
    "datos_total": 150000.00,
    "promedio_saldo": 25.00,
    "promedio_datos": 500.00
  }
}
```

### 🔍 Búsquedas

#### GET /buscar/usuarios
Búsqueda avanzada de usuarios.

**Query Parameters:**
- `q` (string, opcional): Término de búsqueda
- `plataforma` (string, opcional): Filtrar por plataforma
- `operadora` (string, opcional): Filtrar por operadora
- `activo` (boolean, opcional): Filtrar por estado
- `limit` (number, opcional): Límite de resultados
- `offset` (number, opcional): Offset para paginación

#### GET /buscar/lineas
Búsqueda avanzada de líneas.

**Query Parameters:**
- `numero` (string, opcional): Número móvil
- `plataforma` (string, opcional): Filtrar por plataforma
- `activa` (boolean, opcional): Filtrar por estado
- `limit` (number, opcional): Límite de resultados
- `offset` (number, opcional): Offset para paginación

## 🚨 Códigos de Estado HTTP

- `200` - OK: Solicitud exitosa
- `201` - Created: Recurso creado exitosamente
- `400` - Bad Request: Datos de entrada inválidos
- `401` - Unauthorized: No autorizado
- `403` - Forbidden: Acceso denegado
- `404` - Not Found: Recurso no encontrado
- `409` - Conflict: Conflicto (ej: email duplicado)
- `429` - Too Many Requests: Rate limit excedido
- `500` - Internal Server Error: Error interno del servidor
- `503` - Service Unavailable: Servicio no disponible

## 🔧 Configuración

### Variables de Entorno

```env
# Base de datos
DB_HOST=localhost
DB_PORT=3306
DB_NAME=express_app
DB_USER=root
DB_PASSWORD=password

# Servidor
PORT=3000
NODE_ENV=development

# Logging
LOG_LEVEL=info

# Caché
CACHE_ENABLED=true

# Rate Limiting
RATE_LIMIT_ENABLED=true
```

### Configuración de Caché

- **Habilitado por defecto**: `CACHE_ENABLED=true`
- **TTL por defecto**: 5 minutos
- **Tamaño máximo**: 1000 entradas
- **Limpieza automática**: Cada minuto

### Configuración de Logging

- **Nivel por defecto**: `info`
- **Formato**: JSON en producción, texto en desarrollo
- **Archivos**: `logs/error.log`, `logs/warn.log`, `logs/info.log`, `logs/debug.log`

## 🧪 Testing

### Ejecutar Tests

```bash
# Todos los tests
npm test

# Tests en modo watch
npm run test:watch

# Tests con cobertura
npm run test:coverage

# Tests para CI
npm run test:ci
```

### Estructura de Tests

```
tests/
├── setup.js                    # Configuración de tests
├── envSetup.js                 # Variables de entorno
├── globalSetup.js              # Setup global
├── globalTeardown.js           # Limpieza global
├── controllers/
│   └── MobileApiController.test.js
├── middlewares/
│   ├── validation.test.js
│   └── rateLimiter.test.js
└── helpers/
    └── cache.test.js
```

## 📈 Monitoreo y Métricas

### Endpoints de Monitoreo

- `GET /health` - Estado de la aplicación
- `GET /metrics` - Métricas del sistema
- `GET /stats` - Estadísticas de caché y rate limiting

### Métricas Disponibles

- Tiempo de respuesta por endpoint
- Tasa de hits/misses del caché
- Requests por minuto
- Errores por tipo
- Uso de memoria y CPU

## 🔒 Seguridad

### Recomendaciones

1. **Implementar autenticación JWT**
2. **Usar HTTPS en producción**
3. **Validar y sanitizar todas las entradas**
4. **Implementar CORS apropiado**
5. **Usar rate limiting**
6. **Logging de seguridad**
7. **Validación de esquemas**

### Headers de Seguridad

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

## 🚀 Despliegue

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Variables de Entorno de Producción

```env
NODE_ENV=production
LOG_LEVEL=warn
CACHE_ENABLED=true
RATE_LIMIT_ENABLED=true
```

## 📞 Soporte

Para soporte técnico o reportar bugs, contactar al equipo de desarrollo.

---

**Versión**: 1.0.0  
**Última actualización**: 2024-01-01  
**Autor**: Equipo de Desarrollo Movistar
