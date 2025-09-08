package com.example.pruebaapp.data.repository;

import android.content.Context;
import android.util.Log;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MediatorLiveData;
import androidx.lifecycle.MutableLiveData;

import com.example.pruebaapp.data.api.MovistarApiService;
import com.example.pruebaapp.data.local.database.AppDatabase;
import com.example.pruebaapp.data.local.dao.UsuarioDao;
import com.example.pruebaapp.data.local.dao.LineaMovilDao;
import com.example.pruebaapp.data.local.dao.CupoDao;
import com.example.pruebaapp.data.local.entity.UsuarioEntity;
import com.example.pruebaapp.data.local.entity.LineaMovilEntity;
import com.example.pruebaapp.data.local.entity.CupoEntity;
import com.example.pruebaapp.data.model.ApiResponse;
import com.example.pruebaapp.data.model.Usuario;
import com.example.pruebaapp.data.model.LineaMovil;
import com.example.pruebaapp.data.model.Cupo;
import com.example.pruebaapp.data.network.NetworkConfig;
import com.example.pruebaapp.utils.SecureLogger;
import com.example.pruebaapp.utils.NetworkUtils;

import java.util.Date;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

/**
 * Repositorio optimizado que combina caché local y API
 * Implementa estrategia de caché inteligente y reduce llamadas a API
 */
public class OptimizedMovistarRepository {
    
    private static final String TAG = "OptimizedRepository";
    private static OptimizedMovistarRepository instance;
    
    private final MovistarApiService apiService;
    private final UsuarioDao usuarioDao;
    private final LineaMovilDao lineaMovilDao;
    private final CupoDao cupoDao;
    private final ExecutorService executor;
    private final Context context;
    
    // Tiempos de caché en minutos
    private static final int USUARIO_CACHE_TIME = 5;
    private static final int LINEA_CACHE_TIME = 5;
    private static final int CUPO_CACHE_TIME = 2;
    
    private OptimizedMovistarRepository(Context context) {
        this.context = context.getApplicationContext();
        this.apiService = NetworkConfig.getApiService();
        this.usuarioDao = AppDatabase.getInstance(context).usuarioDao();
        this.lineaMovilDao = AppDatabase.getInstance(context).lineaMovilDao();
        this.cupoDao = AppDatabase.getInstance(context).cupoDao();
        this.executor = Executors.newFixedThreadPool(4);
        
        SecureLogger.d(TAG, "Repositorio optimizado inicializado");
    }
    
    public static synchronized OptimizedMovistarRepository getInstance(Context context) {
        if (instance == null) {
            instance = new OptimizedMovistarRepository(context);
        }
        return instance;
    }
    
    // === MÉTODOS DE USUARIO OPTIMIZADOS ===
    
    /**
     * Obtener usuario con estrategia de caché inteligente
     */
    public LiveData<ApiResponse<Usuario>> obtenerUsuario(int id) {
        MediatorLiveData<ApiResponse<Usuario>> result = new MediatorLiveData<>();
        
        // Primero intentar obtener del caché local
        LiveData<UsuarioEntity> cachedUsuario = usuarioDao.getUsuarioById(id);
        
        result.addSource(cachedUsuario, usuarioEntity -> {
            if (usuarioEntity != null && !usuarioEntity.isCacheExpired()) {
                // Usar datos del caché
                Usuario usuario = convertToUsuario(usuarioEntity);
                ApiResponse<Usuario> response = new ApiResponse<>();
                response.setSuccess(true);
                response.setData(usuario);
                result.setValue(response);
                
                SecureLogger.logUserData("cache_hit", String.valueOf(id), "Usuario obtenido del caché");
            } else {
                // Caché expirado o no existe, obtener de API
                if (NetworkUtils.isNetworkAvailable(context)) {
                    fetchUsuarioFromApi(id, result);
                } else {
                    // Sin conexión, usar datos del caché aunque estén expirados
                    if (usuarioEntity != null) {
                        Usuario usuario = convertToUsuario(usuarioEntity);
                        ApiResponse<Usuario> response = new ApiResponse<>();
                        response.setSuccess(true);
                        response.setData(usuario);
                        response.setMessage("Datos offline - puede estar desactualizado");
                        result.setValue(response);
                        
                        SecureLogger.logUserData("offline_fallback", String.valueOf(id), "Usuario obtenido offline");
                    } else {
                        // No hay datos en caché y sin conexión
                        ApiResponse<Usuario> errorResponse = new ApiResponse<>();
                        errorResponse.setSuccess(false);
                        errorResponse.setMessage("Sin conexión y no hay datos en caché");
                        result.setValue(errorResponse);
                    }
                }
            }
        });
        
        return result;
    }
    
    /**
     * Obtener usuario completo con líneas y cupos en una sola llamada
     */
    public LiveData<ApiResponse<Usuario>> obtenerUsuarioCompleto(int id) {
        MediatorLiveData<ApiResponse<Usuario>> result = new MediatorLiveData<>();
        
        // Verificar si tenemos datos recientes en caché
        executor.execute(() -> {
            UsuarioEntity usuarioEntity = usuarioDao.getUsuarioByIdSync(id);
            List<LineaMovilEntity> lineasEntity = lineaMovilDao.getLineasByUsuarioSync(id);
            
            boolean hasRecentData = usuarioEntity != null && !usuarioEntity.isCacheExpired();
            boolean hasRecentLineas = lineasEntity != null && !lineasEntity.isEmpty() && 
                                    !lineasEntity.get(0).isCacheExpired();
            
            if (hasRecentData && hasRecentLineas) {
                // Construir usuario completo desde caché
                Usuario usuario = buildUsuarioCompletoFromCache(usuarioEntity, lineasEntity);
                ApiResponse<Usuario> response = new ApiResponse<>();
                response.setSuccess(true);
                response.setData(usuario);
                result.postValue(response);
                
                SecureLogger.logUserData("complete_cache_hit", String.valueOf(id), "Usuario completo del caché");
            } else if (NetworkUtils.isNetworkAvailable(context)) {
                // Obtener de API
                fetchUsuarioCompletoFromApi(id, result);
            } else {
                // Fallback offline
                if (usuarioEntity != null) {
                    Usuario usuario = buildUsuarioCompletoFromCache(usuarioEntity, lineasEntity);
                    ApiResponse<Usuario> response = new ApiResponse<>();
                    response.setSuccess(true);
                    response.setData(usuario);
                    response.setMessage("Datos offline - puede estar desactualizado");
                    result.postValue(response);
                } else {
                    ApiResponse<Usuario> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage("Sin conexión y no hay datos en caché");
                    result.postValue(errorResponse);
                }
            }
        });
        
        return result;
    }
    
    // === MÉTODOS DE CUPO OPTIMIZADOS ===
    
    /**
     * Obtener cupo activo con caché inteligente
     */
    public LiveData<ApiResponse<Cupo>> obtenerCupoActivo(int lineaId) {
        MediatorLiveData<ApiResponse<Cupo>> result = new MediatorLiveData<>();
        
        LiveData<CupoEntity> cachedCupo = cupoDao.getCupoActivo(lineaId);
        
        result.addSource(cachedCupo, cupoEntity -> {
            if (cupoEntity != null && !cupoEntity.isCacheExpired()) {
                // Usar datos del caché
                Cupo cupo = convertToCupo(cupoEntity);
                ApiResponse<Cupo> response = new ApiResponse<>();
                response.setSuccess(true);
                response.setData(cupo);
                result.setValue(response);
                
                SecureLogger.logUserData("cupo_cache_hit", String.valueOf(lineaId), "Cupo obtenido del caché");
            } else {
                // Caché expirado, obtener de API
                if (NetworkUtils.isNetworkAvailable(context)) {
                    fetchCupoActivoFromApi(lineaId, result);
                } else {
                    // Sin conexión, usar datos del caché aunque estén expirados
                    if (cupoEntity != null) {
                        Cupo cupo = convertToCupo(cupoEntity);
                        ApiResponse<Cupo> response = new ApiResponse<>();
                        response.setSuccess(true);
                        response.setData(cupo);
                        response.setMessage("Datos offline - puede estar desactualizado");
                        result.setValue(response);
                    } else {
                        ApiResponse<Cupo> errorResponse = new ApiResponse<>();
                        errorResponse.setSuccess(false);
                        errorResponse.setMessage("Sin conexión y no hay datos en caché");
                        result.setValue(errorResponse);
                    }
                }
            }
        });
        
        return result;
    }
    
    // === MÉTODOS PRIVADOS DE API ===
    
    private void fetchUsuarioFromApi(int id, MediatorLiveData<ApiResponse<Usuario>> result) {
        Call<ApiResponse<Usuario>> call = apiService.obtenerUsuario(id);
        call.enqueue(new Callback<ApiResponse<Usuario>>() {
            @Override
            public void onResponse(Call<ApiResponse<Usuario>> call, Response<ApiResponse<Usuario>> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    Usuario usuario = response.body().getData();
                    
                    // Guardar en caché local
                    executor.execute(() -> {
                        UsuarioEntity entity = convertToUsuarioEntity(usuario);
                        usuarioDao.insertOrUpdate(entity);
                        SecureLogger.logUserData("api_success", String.valueOf(id), "Usuario guardado en caché");
                    });
                    
                    result.setValue(response.body());
                } else {
                    result.setValue(createErrorResponse("Error al obtener usuario"));
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<Usuario>> call, Throwable t) {
                SecureLogger.logNetworkError("obtenerUsuario", String.valueOf(id), t.getMessage());
                result.setValue(createErrorResponse("Error de conexión: " + t.getMessage()));
            }
        });
    }
    
    private void fetchUsuarioCompletoFromApi(int id, MediatorLiveData<ApiResponse<Usuario>> result) {
        Call<ApiResponse<Usuario>> call = apiService.obtenerUsuario(id);
        call.enqueue(new Callback<ApiResponse<Usuario>>() {
            @Override
            public void onResponse(Call<ApiResponse<Usuario>> call, Response<ApiResponse<Usuario>> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    Usuario usuario = response.body().getData();
                    
                    // Guardar usuario completo en caché
                    executor.execute(() -> {
                        saveUsuarioCompletoToCache(usuario);
                        SecureLogger.logUserData("complete_api_success", String.valueOf(id), "Usuario completo guardado en caché");
                    });
                    
                    result.postValue(response.body());
                } else {
                    result.postValue(createErrorResponse("Error al obtener usuario completo"));
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<Usuario>> call, Throwable t) {
                SecureLogger.logNetworkError("obtenerUsuarioCompleto", String.valueOf(id), t.getMessage());
                result.postValue(createErrorResponse("Error de conexión: " + t.getMessage()));
            }
        });
    }
    
    private void fetchCupoActivoFromApi(int lineaId, MediatorLiveData<ApiResponse<Cupo>> result) {
        Call<ApiResponse<Cupo>> call = apiService.obtenerCupoActivo(lineaId);
        call.enqueue(new Callback<ApiResponse<Cupo>>() {
            @Override
            public void onResponse(Call<ApiResponse<Cupo>> call, Response<ApiResponse<Cupo>> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    Cupo cupo = response.body().getData();
                    
                    // Guardar en caché local
                    executor.execute(() -> {
                        CupoEntity entity = convertToCupoEntity(cupo);
                        cupoDao.insertOrUpdate(entity);
                        SecureLogger.logUserData("cupo_api_success", String.valueOf(lineaId), "Cupo guardado en caché");
                    });
                    
                    result.setValue(response.body());
                } else {
                    result.setValue(createErrorResponse("Error al obtener cupo activo"));
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<Cupo>> call, Throwable t) {
                SecureLogger.logNetworkError("obtenerCupoActivo", String.valueOf(lineaId), t.getMessage());
                result.setValue(createErrorResponse("Error de conexión: " + t.getMessage()));
            }
        });
    }
    
    // === MÉTODOS DE CONVERSIÓN ===
    
    private Usuario convertToUsuario(UsuarioEntity entity) {
        Usuario usuario = new Usuario();
        usuario.setId(entity.getId());
        usuario.setNombre(entity.getNombre());
        usuario.setMail(entity.getMail());
        usuario.setActivo(entity.isActivo());
        // Las líneas se cargan por separado para optimizar
        return usuario;
    }
    
    private UsuarioEntity convertToUsuarioEntity(Usuario usuario) {
        UsuarioEntity entity = new UsuarioEntity();
        entity.setId(usuario.getId());
        entity.setNombre(usuario.getNombre());
        entity.setMail(usuario.getMail());
        entity.setActivo(usuario.isActivo());
        entity.updateCacheTimestamp();
        return entity;
    }
    
    private Cupo convertToCupo(CupoEntity entity) {
        Cupo cupo = new Cupo();
        cupo.setId(entity.getId());
        cupo.setLineaId(entity.getLineaId());
        cupo.setSaldo(entity.getSaldo());
        cupo.setSaldoFormateado(entity.getSaldoFormateado());
        cupo.setDatos(entity.getDatos());
        cupo.setDatosFormateados(entity.getDatosFormateados());
        cupo.setEstado(entity.getEstado());
        cupo.setActivo(entity.isActivo());
        cupo.setObservaciones(entity.getObservaciones());
        return cupo;
    }
    
    private CupoEntity convertToCupoEntity(Cupo cupo) {
        CupoEntity entity = new CupoEntity();
        entity.setId(cupo.getId());
        entity.setLineaId(cupo.getLineaId());
        entity.setSaldo(cupo.getSaldo());
        entity.setSaldoFormateado(cupo.getSaldoFormateado());
        entity.setDatos(cupo.getDatos());
        entity.setDatosFormateados(cupo.getDatosFormateados());
        entity.setEstado(cupo.getEstado());
        entity.setActivo(cupo.isActivo());
        entity.setObservaciones(cupo.getObservaciones());
        entity.updateCacheTimestamp();
        return entity;
    }
    
    private Usuario buildUsuarioCompletoFromCache(UsuarioEntity usuarioEntity, List<LineaMovilEntity> lineasEntity) {
        Usuario usuario = convertToUsuario(usuarioEntity);
        
        // Convertir líneas y cargar cupos
        for (LineaMovilEntity lineaEntity : lineasEntity) {
            LineaMovil linea = convertToLineaMovil(lineaEntity);
            
            // Cargar cupo activo de la línea
            CupoEntity cupoEntity = cupoDao.getCupoActivoSync(linea.getId());
            if (cupoEntity != null) {
                linea.setCupo(convertToCupo(cupoEntity));
            }
            
            usuario.getLineas().add(linea);
        }
        
        return usuario;
    }
    
    private LineaMovil convertToLineaMovil(LineaMovilEntity entity) {
        LineaMovil linea = new LineaMovil();
        linea.setId(entity.getId());
        linea.setUsuarioId(entity.getUsuarioId());
        linea.setNumeroMovil(entity.getNumeroMovil());
        linea.setPlataforma(entity.getPlataforma());
        linea.setActiva(entity.isActiva());
        return linea;
    }
    
    private void saveUsuarioCompletoToCache(Usuario usuario) {
        // Guardar usuario
        UsuarioEntity usuarioEntity = convertToUsuarioEntity(usuario);
        usuarioDao.insertOrUpdate(usuarioEntity);
        
        // Guardar líneas
        if (usuario.getLineas() != null) {
            for (LineaMovil linea : usuario.getLineas()) {
                LineaMovilEntity lineaEntity = convertToLineaMovilEntity(linea);
                lineaMovilDao.insertOrUpdate(lineaEntity);
                
                // Guardar cupo si existe
                if (linea.getCupo() != null) {
                    CupoEntity cupoEntity = convertToCupoEntity(linea.getCupo());
                    cupoDao.insertOrUpdate(cupoEntity);
                }
            }
        }
    }
    
    private LineaMovilEntity convertToLineaMovilEntity(LineaMovil linea) {
        LineaMovilEntity entity = new LineaMovilEntity();
        entity.setId(linea.getId());
        entity.setUsuarioId(linea.getUsuarioId());
        entity.setNumeroMovil(linea.getNumeroMovil());
        entity.setPlataforma(linea.getPlataforma());
        entity.setActiva(linea.isActiva());
        entity.updateCacheTimestamp();
        return entity;
    }
    
    private <T> ApiResponse<T> createErrorResponse(String message) {
        ApiResponse<T> response = new ApiResponse<>();
        response.setSuccess(false);
        response.setMessage(message);
        return response;
    }
    
    /**
     * Limpiar caché expirado
     */
    public void limpiarCacheExpirado() {
        executor.execute(() -> {
            long expiredTimestamp = System.currentTimeMillis() - (30 * 60 * 1000); // 30 minutos
            usuarioDao.deleteExpiredCache(expiredTimestamp);
            lineaMovilDao.deleteExpiredCache(expiredTimestamp);
            cupoDao.deleteExpiredCache(expiredTimestamp);
            SecureLogger.d(TAG, "Caché expirado limpiado");
        });
    }
    
    /**
     * Cerrar recursos
     */
    public void close() {
        executor.shutdown();
    }
}
