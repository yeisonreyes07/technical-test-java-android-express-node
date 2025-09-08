package com.example.pruebaapp.domain.usecase;

import androidx.lifecycle.LiveData;
import com.example.pruebaapp.data.model.ApiResponse;
import com.example.pruebaapp.data.model.Usuario;
import com.example.pruebaapp.domain.repository.UsuarioRepository;
import com.example.pruebaapp.utils.SecureLogger;

/**
 * Caso de uso para obtener usuario
 * Implementa la lógica de negocio para obtener un usuario
 */
public class GetUsuarioUseCase {
    
    private static final String TAG = "GetUsuarioUseCase";
    private final UsuarioRepository usuarioRepository;
    
    public GetUsuarioUseCase(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }
    
    /**
     * Ejecutar caso de uso para obtener usuario por ID
     */
    public LiveData<ApiResponse<Usuario>> execute(int usuarioId) {
        SecureLogger.logUserData("use_case_execute", String.valueOf(usuarioId), "Obteniendo usuario");
        
        // Validar entrada
        if (usuarioId <= 0) {
            ApiResponse<Usuario> errorResponse = new ApiResponse<>();
            errorResponse.setSuccess(false);
            errorResponse.setMessage("ID de usuario inválido");
            return new androidx.lifecycle.MutableLiveData<ApiResponse<Usuario>>() {{
                setValue(errorResponse);
            }};
        }
        
        return usuarioRepository.getUsuario(usuarioId);
    }
    
    /**
     * Ejecutar caso de uso para obtener usuario completo con líneas y cupos
     */
    public LiveData<ApiResponse<Usuario>> executeCompleto(int usuarioId) {
        SecureLogger.logUserData("use_case_execute_completo", String.valueOf(usuarioId), "Obteniendo usuario completo");
        
        // Validar entrada
        if (usuarioId <= 0) {
            ApiResponse<Usuario> errorResponse = new ApiResponse<>();
            errorResponse.setSuccess(false);
            errorResponse.setMessage("ID de usuario inválido");
            return new androidx.lifecycle.MutableLiveData<ApiResponse<Usuario>>() {{
                setValue(errorResponse);
            }};
        }
        
        return usuarioRepository.getUsuarioCompleto(usuarioId);
    }
}
