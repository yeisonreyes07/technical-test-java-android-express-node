package com.example.pruebaapp.data.repository;

import android.util.Log;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import com.example.pruebaapp.data.api.MovistarApiService;
import com.example.pruebaapp.data.model.ApiResponse;
import com.example.pruebaapp.data.model.Cupo;
import com.example.pruebaapp.data.model.CupoRequest;
import com.example.pruebaapp.data.model.Usuario;
import com.example.pruebaapp.data.model.UsuarioRequest;
import com.example.pruebaapp.data.model.LineaMovil;
import com.example.pruebaapp.data.model.LineaEspecifica;
import com.example.pruebaapp.data.model.CuposResponse;
import com.example.pruebaapp.data.model.LineaPrepagoRequest;
import com.example.pruebaapp.data.model.LineaPostpagoRequest;
import com.example.pruebaapp.data.network.NetworkConfig;

import java.util.List;
import java.util.Map;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

/**
 * Repositorio que encapsula todas las operaciones de la API REST de Movistar
 * Maneja la lógica de red y proporciona datos a los ViewModels
 */
public class MovistarRepository {
    
    private static final String TAG = "MovistarRepository";
    private static MovistarRepository instance;
    private final MovistarApiService apiService;
    
    // Constructor privado para singleton
    private MovistarRepository() {
        this.apiService = NetworkConfig.getApiService();
    }
    
    /**
     * Obtener instancia singleton del repositorio
     */
    public static synchronized MovistarRepository getInstance() {
        if (instance == null) {
            instance = new MovistarRepository();
        }
        return instance;
    }
    
    // === MÉTODOS DE USUARIOS ===
    
    /**
     * Obtener usuario por ID
     */
    public LiveData<ApiResponse<Usuario>> obtenerUsuario(int id) {
        MutableLiveData<ApiResponse<Usuario>> result = new MutableLiveData<>();
        
        Call<ApiResponse<Usuario>> call = apiService.obtenerUsuario(id);
        call.enqueue(new Callback<ApiResponse<Usuario>>() {
            @Override
            public void onResponse(Call<ApiResponse<Usuario>> call, Response<ApiResponse<Usuario>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Usuario obtenido exitosamente: " + id);
                } else {
                    ApiResponse<Usuario> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error al obtener usuario: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<Usuario>> call, Throwable t) {
                ApiResponse<Usuario> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red al obtener usuario", t);
            }
        });
        
        return result;
    }
    
    /**
     * Obtener usuario por email
     */
    public LiveData<ApiResponse<Usuario>> obtenerUsuarioPorEmail(String email) {
        MutableLiveData<ApiResponse<Usuario>> result = new MutableLiveData<>();
        
        Call<ApiResponse<Usuario>> call = apiService.obtenerUsuarioPorEmail(email);
        call.enqueue(new Callback<ApiResponse<Usuario>>() {
            @Override
            public void onResponse(Call<ApiResponse<Usuario>> call, Response<ApiResponse<Usuario>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Usuario obtenido por email exitosamente: " + email);
                } else {
                    ApiResponse<Usuario> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error al obtener usuario por email: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<Usuario>> call, Throwable t) {
                ApiResponse<Usuario> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red al obtener usuario por email", t);
            }
        });
        
        return result;
    }
    
    /**
     * Crear un nuevo usuario
     */
    public LiveData<ApiResponse<Usuario>> crearUsuario(String nombre, String email, String numero) {
        MutableLiveData<ApiResponse<Usuario>> result = new MutableLiveData<>();
        
        UsuarioRequest request = new UsuarioRequest(nombre, email, numero);
        Call<ApiResponse<Usuario>> call = apiService.crearUsuario(request);
        
        call.enqueue(new Callback<ApiResponse<Usuario>>() {
            @Override
            public void onResponse(Call<ApiResponse<Usuario>> call, Response<ApiResponse<Usuario>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Usuario creado exitosamente: " + numero);
                } else {
                    ApiResponse<Usuario> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error al crear usuario: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<Usuario>> call, Throwable t) {
                ApiResponse<Usuario> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red al crear usuario", t);
            }
        });
        
        return result;
    }
    
    // === MÉTODOS DE LÍNEAS MÓVILES ===
    
    /**
     * Obtener todas las líneas de un usuario
     */
    public LiveData<ApiResponse<List<LineaMovil>>> obtenerLineas(int usuarioId) {
        MutableLiveData<ApiResponse<List<LineaMovil>>> result = new MutableLiveData<>();
        
        Call<ApiResponse<List<LineaMovil>>> call = apiService.obtenerLineas(usuarioId, true, null);
        call.enqueue(new Callback<ApiResponse<List<LineaMovil>>>() {
            @Override
            public void onResponse(Call<ApiResponse<List<LineaMovil>>> call, Response<ApiResponse<List<LineaMovil>>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Líneas obtenidas para usuario: " + usuarioId);
                } else {
                    ApiResponse<List<LineaMovil>> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error al obtener líneas: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<List<LineaMovil>>> call, Throwable t) {
                ApiResponse<List<LineaMovil>> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red al obtener líneas", t);
            }
        });
        
        return result;
    }
    
    /**
     * Obtener línea prepago de un usuario
     */
    public LiveData<ApiResponse<LineaMovil>> obtenerLineaPrepago(int usuarioId) {
        MutableLiveData<ApiResponse<LineaMovil>> result = new MutableLiveData<>();
        
        Call<ApiResponse<LineaMovil>> call = apiService.obtenerLineaPrepago(usuarioId);
        call.enqueue(new Callback<ApiResponse<LineaMovil>>() {
            @Override
            public void onResponse(Call<ApiResponse<LineaMovil>> call, Response<ApiResponse<LineaMovil>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Línea prepago obtenida para usuario: " + usuarioId);
                } else {
                    ApiResponse<LineaMovil> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error al obtener línea prepago: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<LineaMovil>> call, Throwable t) {
                ApiResponse<LineaMovil> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red al obtener línea prepago", t);
            }
        });
        
        return result;
    }
    
    /**
     * Obtener línea postpago de un usuario
     */
    public LiveData<ApiResponse<LineaMovil>> obtenerLineaPostpago(int usuarioId) {
        MutableLiveData<ApiResponse<LineaMovil>> result = new MutableLiveData<>();
        
        Call<ApiResponse<LineaMovil>> call = apiService.obtenerLineaPostpago(usuarioId);
        call.enqueue(new Callback<ApiResponse<LineaMovil>>() {
            @Override
            public void onResponse(Call<ApiResponse<LineaMovil>> call, Response<ApiResponse<LineaMovil>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Línea postpago obtenida para usuario: " + usuarioId);
                } else {
                    ApiResponse<LineaMovil> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error al obtener línea postpago: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<LineaMovil>> call, Throwable t) {
                ApiResponse<LineaMovil> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red al obtener línea postpago", t);
            }
        });
        
        return result;
    }

    // === MÉTODOS DE CUPOS ===
    
    /**
     * Obtener cupo activo de una línea
     */
    public LiveData<ApiResponse<Cupo>> obtenerCupoActivo(int lineaId) {
        MutableLiveData<ApiResponse<Cupo>> result = new MutableLiveData<>();
        
        Call<ApiResponse<Cupo>> call = apiService.obtenerCupoActivo(lineaId);
        call.enqueue(new Callback<ApiResponse<Cupo>>() {
            @Override
            public void onResponse(Call<ApiResponse<Cupo>> call, Response<ApiResponse<Cupo>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Cupo activo obtenido para línea: " + lineaId);
                } else {
                    ApiResponse<Cupo> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error al obtener cupo activo: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<Cupo>> call, Throwable t) {
                ApiResponse<Cupo> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red al obtener cupo activo", t);
            }
        });
        
        return result;
    }
    
    /**
     * Crear una recarga (cupo) para una línea
     */
    public LiveData<ApiResponse<Cupo>> recargarCupo(int lineaId, double saldo, double datos, String observaciones) {
        MutableLiveData<ApiResponse<Cupo>> result = new MutableLiveData<>();
        
        CupoRequest request = new CupoRequest(saldo, datos, null, observaciones);
        Call<ApiResponse<Cupo>> call = apiService.crearCupo(lineaId, request);
        
        call.enqueue(new Callback<ApiResponse<Cupo>>() {
            @Override
            public void onResponse(Call<ApiResponse<Cupo>> call, Response<ApiResponse<Cupo>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Recarga realizada exitosamente para línea: " + lineaId);
                } else {
                    ApiResponse<Cupo> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error en recarga: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<Cupo>> call, Throwable t) {
                ApiResponse<Cupo> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red en recarga", t);
            }
        });
        
        return result;
    }
    
    /**
     * Obtener historial de cupos de una línea
     */
    public LiveData<ApiResponse<List<Cupo>>> obtenerHistorialCupos(int lineaId, int limite, int offset) {
        MutableLiveData<ApiResponse<List<Cupo>>> result = new MutableLiveData<>();
        
        Call<ApiResponse<List<Cupo>>> call = apiService.obtenerCupos(lineaId, limite, offset, null);
        call.enqueue(new Callback<ApiResponse<List<Cupo>>>() {
            @Override
            public void onResponse(Call<ApiResponse<List<Cupo>>> call, Response<ApiResponse<List<Cupo>>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Historial obtenido para línea: " + lineaId);
                } else {
                    ApiResponse<List<Cupo>> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error al obtener historial: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<List<Cupo>>> call, Throwable t) {
                ApiResponse<List<Cupo>> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red al obtener historial", t);
            }
        });
        
        return result;
    }
    
    // === MÉTODOS DE RECARGA POR LÍNEA ===
    
    /**
     * Recargar línea prepago
     */
    public LiveData<ApiResponse<LineaMovil>> recargarLineaPrepago(int usuarioId, double saldo, double datos, String observaciones) {
        MutableLiveData<ApiResponse<LineaMovil>> result = new MutableLiveData<>();
        
        LineaPrepagoRequest request = new LineaPrepagoRequest(null, null, saldo, datos, observaciones);
        Call<ApiResponse<LineaMovil>> call = apiService.recargarLineaPrepago(usuarioId, request);
        
        call.enqueue(new Callback<ApiResponse<LineaMovil>>() {
            @Override
            public void onResponse(Call<ApiResponse<LineaMovil>> call, Response<ApiResponse<LineaMovil>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Recarga prepago realizada para usuario: " + usuarioId);
                } else {
                    ApiResponse<LineaMovil> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error en recarga prepago: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<LineaMovil>> call, Throwable t) {
                ApiResponse<LineaMovil> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red en recarga prepago", t);
            }
        });
        
        return result;
    }
    
    /**
     * Recargar línea postpago
     */
    public LiveData<ApiResponse<LineaMovil>> recargarLineaPostpago(int usuarioId, double saldo, double datos, String observaciones) {
        MutableLiveData<ApiResponse<LineaMovil>> result = new MutableLiveData<>();
        
        LineaPostpagoRequest request = new LineaPostpagoRequest(null, null, saldo, datos, observaciones);
        Call<ApiResponse<LineaMovil>> call = apiService.recargarLineaPostpago(usuarioId, request);
        
        call.enqueue(new Callback<ApiResponse<LineaMovil>>() {
            @Override
            public void onResponse(Call<ApiResponse<LineaMovil>> call, Response<ApiResponse<LineaMovil>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "Recarga postpago realizada para usuario: " + usuarioId);
                } else {
                    ApiResponse<LineaMovil> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage(getErrorMessage(response.code()));
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error en recarga postpago: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<LineaMovil>> call, Throwable t) {
                ApiResponse<LineaMovil> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("Error de conexión: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de red en recarga postpago", t);
            }
        });
        
        return result;
    }
    
    // === MÉTODOS UTILITARIOS ===
    
    /**
     * Verificar estado de la API
     */
    public LiveData<ApiResponse<Map<String, Object>>> verificarSaludAPI() {
        MutableLiveData<ApiResponse<Map<String, Object>>> result = new MutableLiveData<>();
        
        Call<ApiResponse<Map<String, Object>>> call = apiService.verificarSalud();
        call.enqueue(new Callback<ApiResponse<Map<String, Object>>>() {
            @Override
            public void onResponse(Call<ApiResponse<Map<String, Object>>> call, Response<ApiResponse<Map<String, Object>>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    result.setValue(response.body());
                    Log.d(TAG, "API funcionando correctamente");
                } else {
                    ApiResponse<Map<String, Object>> errorResponse = new ApiResponse<>();
                    errorResponse.setSuccess(false);
                    errorResponse.setMessage("API no disponible");
                    result.setValue(errorResponse);
                    Log.e(TAG, "Error en health check: " + response.code());
                }
            }
            
            @Override
            public void onFailure(Call<ApiResponse<Map<String, Object>>> call, Throwable t) {
                ApiResponse<Map<String, Object>> errorResponse = new ApiResponse<>();
                errorResponse.setSuccess(false);
                errorResponse.setMessage("API no accesible: " + t.getMessage());
                result.setValue(errorResponse);
                Log.e(TAG, "Error de conexión en health check", t);
            }
        });
        
        return result;
    }
    
    /**
     * Obtener mensaje de error basado en código HTTP
     */
    private String getErrorMessage(int code) {
        switch (code) {
            case 400:
                return "Datos inválidos. Verifica la información enviada.";
            case 404:
                return "Usuario o recurso no encontrado.";
            case 409:
                return "Email o número móvil ya registrado.";
            case 500:
                return "Error del servidor. Intenta más tarde.";
            default:
                return "Error desconocido (Código: " + code + ")";
        }
    }
}
