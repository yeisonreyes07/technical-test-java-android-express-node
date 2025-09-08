# 📱 **Aplicación Android Movistar**

Aplicación móvil para gestión de líneas Movistar con caché local, manejo seguro de errores y arquitectura optimizada.

## 🚀 **Características Principales**

- ✅ **Caché local** con Room Database
- ✅ **Logging seguro** que sanitiza datos sensibles
- ✅ **Manejo centralizado de errores**
- ✅ **Arquitectura Clean Architecture**
- ✅ **Tests automatizados** (unitarios e integración)
- ✅ **Optimización de llamadas API**

## 🛠️ **Tecnologías**

- **Android**: Java, Room Database, Retrofit, OkHttp
- **Arquitectura**: MVVM, Repository Pattern, Use Cases
- **Testing**: JUnit, Mockito, AndroidX Test
- **Networking**: Retrofit, Gson, HttpLoggingInterceptor

## 📦 **Instalación**

```bash
# Clonar repositorio
git clone <repository-url>
cd app-java/app

# Compilar aplicación
./gradlew assembleDebug

# Instalar en dispositivo
./gradlew installDebug
```

## 🔧 **Configuración**

### **URL del Backend**
Editar `NetworkConfig.java`:
```java
private static final String BASE_URL = "http://192.168.0.239:3000/api/mobile/";
```

### **Modo Debug/Release**
Editar `AppConfigSimple.java`:
```java
public static boolean isDebugMode() {
    return true; // false para producción
}
```

## 🧪 **Testing**

```bash
# Tests unitarios
./gradlew test

# Tests de integración
./gradlew connectedAndroidTest

# Cobertura de tests
./gradlew jacocoTestReport
```

## 📱 **Funcionalidades**

### **Gestión de Usuarios**
- Cambio entre 14 usuarios de prueba
- Información de líneas prepago/postpago
- Caché inteligente con sincronización automática

### **Información de Líneas**
- Saldo y datos en tiempo real
- Historial de recargas
- Estados de línea (activo/inactivo/expirado)

### **Recargas**
- Recarga de saldo y datos
- Validación de entrada
- Confirmación de transacciones

## 🏗️ **Arquitectura**

```
app/
├── data/           # Capa de datos
│   ├── api/       # Servicios de API
│   ├── local/     # Base de datos local
│   └── repository/ # Repositorios
├── domain/        # Capa de dominio
│   ├── usecase/  # Casos de uso
│   └── repository/ # Interfaces
├── ui/           # Capa de presentación
│   └── home/     # Fragmentos y ViewModels
├── utils/        # Utilidades
└── config/       # Configuración
```

## 🔐 **Seguridad**

- **Logs sanitizados**: Datos sensibles se ocultan automáticamente
- **Validación de entrada**: Prevención de inyección
- **Manejo seguro de errores**: Mensajes sin información sensible

## 📊 **Rendimiento**

- **Caché local**: Reduce llamadas a API
- **Timeouts optimizados**: 30 segundos en producción
- **Reintentos automáticos**: Hasta 3 intentos
- **Buffer de red**: 8KB en producción

## 🐛 **Debugging**

### **Logs Seguros**
```java
SecureLogger.d("TAG", "Mensaje con datos sensibles");
// Automáticamente sanitiza emails, teléfonos, montos
```

### **Verificar Caché**
```java
AppDatabase database = AppDatabase.getInstance(context);
UsuarioDao dao = database.usuarioDao();
int isCached = dao.isUsuarioCached(userId);
```

## 🚨 **Solución de Problemas**

### **Error de Compilación**
```bash
./gradlew clean
./gradlew assembleDebug
```

### **Error de Red**
1. Verificar que el backend esté ejecutándose
2. Verificar URL en `NetworkConfig.java`
3. Verificar conectividad de red

### **Error de Caché**
```java
OptimizedMovistarRepository repository = OptimizedMovistarRepository.getInstance(context);
repository.limpiarCacheExpirado();
```

## 📈 **Métricas**

- **Tiempo de caché**: 1 minuto (debug), 5 minutos (producción)
- **Timeout de red**: 30 segundos
- **Reintentos**: 3 máximo
- **Tamaño de caché**: 100 elementos máximo

## 🔄 **Flujo de Datos**

1. **Usuario** → ViewModel
2. **ViewModel** → UseCase
3. **UseCase** → Repository
4. **Repository** → API/Cache
5. **Respuesta** → LiveData → UI


# 🙏 **Agradecimientos**
- Agradecemos a todos los colaboradores y la comunidad de código abierto.
- Gracias a [Room](https://developer.android.com/training/data-storage/room) por facilitar la gestión de bases de datos.
- Agradecimientos especiales a [Retrofit](https://square.github.io/retrofit/) por simplificar las llamadas a APIs.