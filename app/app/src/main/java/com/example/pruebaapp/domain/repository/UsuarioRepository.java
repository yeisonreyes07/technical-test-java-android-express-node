package com.example.pruebaapp.domain.repository;

import androidx.lifecycle.LiveData;
import com.example.pruebaapp.data.model.ApiResponse;
import com.example.pruebaapp.data.model.Usuario;

/**
 * Interfaz del repositorio de usuario
 * Define el contrato para operaciones de usuario
 */
public interface UsuarioRepository {
    
    /**
     * Obtener usuario por ID
     */
    LiveData<ApiResponse<Usuario>> getUsuario(int id);
    
    /**
     * Obtener usuario completo con líneas y cupos
     */
    LiveData<ApiResponse<Usuario>> getUsuarioCompleto(int id);
    
    /**
     * Obtener usuario por email
     */
    LiveData<ApiResponse<Usuario>> getUsuarioPorEmail(String email);
    
    /**
     * Crear nuevo usuario
     */
    LiveData<ApiResponse<Usuario>> crearUsuario(String nombre, String email, String numero);
    
    /**
     * Actualizar usuario
     */
    LiveData<ApiResponse<Usuario>> actualizarUsuario(int id, String nombre, String email);
    
    /**
     * Eliminar usuario
     */
    LiveData<ApiResponse<Void>> eliminarUsuario(int id);
    
    /**
     * Buscar usuarios
     */
    LiveData<ApiResponse<java.util.List<Usuario>>> buscarUsuarios(String query, String operadora, String plataforma, Integer limit);
}
