package com.example.pruebaapp.data.api;

import com.example.pruebaapp.data.model.ApiResponse;
import com.example.pruebaapp.data.model.Usuario;
import com.example.pruebaapp.data.model.Cupo;
import com.example.pruebaapp.data.model.LineaMovil;
import com.example.pruebaapp.data.model.UsuarioRequest;
import com.example.pruebaapp.data.model.CupoRequest;
import com.example.pruebaapp.data.model.LineaEspecifica;
import com.example.pruebaapp.data.model.CuposResponse;
import com.example.pruebaapp.data.model.LineaPrepagoRequest;
import com.example.pruebaapp.data.model.LineaPostpagoRequest;

import java.util.List;
import java.util.Map;

import retrofit2.Call;
import retrofit2.Response;
import retrofit2.http.Body;
import retrofit2.http.DELETE;
import retrofit2.http.GET;
import retrofit2.http.POST;
import retrofit2.http.PUT;
import retrofit2.http.Path;
import retrofit2.http.Query;

/**
 * Interface que define todos los endpoints de la API REST de Movistar
 */
public interface MovistarApiService {

    // === ENDPOINTS DE USUARIOS ===

    /**
     * Buscar/listar usuarios con filtros opcionales
     */
    @GET("usuarios")
    Call<ApiResponse<List<Usuario>>> buscarUsuarios(
            @Query("q") String busqueda,
            @Query("operadora") String operadora,
            @Query("plataforma") String plataforma,
            @Query("limit") Integer limite
    );

    /**
     * Crear un nuevo usuario
     */
    @POST("usuarios")
    Call<ApiResponse<Usuario>> crearUsuario(@Body UsuarioRequest usuario);

    /**
     * Obtener un usuario específico por ID
     */
    @GET("usuarios/{id}")
    Call<ApiResponse<Usuario>> obtenerUsuario(@Path("id") int id);

    /**
     * Obtener un usuario específico por email
     */
    @GET("usuarios/email/{email}")
    Call<ApiResponse<Usuario>> obtenerUsuarioPorEmail(@Path("email") String email);

    /**
     * Actualizar un usuario existente
     */
    @PUT("usuarios/{id}")
    Call<ApiResponse<Usuario>> actualizarUsuario(
            @Path("id") int id,
            @Body UsuarioRequest datos
    );

    /**
     * Eliminar/desactivar un usuario
     */
    @DELETE("usuarios/{id}")
    Call<ApiResponse<Map<String, Object>>> eliminarUsuario(@Path("id") int id);

    // === ENDPOINTS DE LÍNEAS MÓVILES ===

    /**
     * Obtener todas las líneas de un usuario
     */
    @GET("usuarios/{id}/lineas")
    Call<ApiResponse<List<LineaMovil>>> obtenerLineas(
            @Path("id") int id,
            @Query("activa") Boolean activa,
            @Query("plataforma") String plataforma
    );

    /**
     * Obtener una línea específica
     */
    @GET("lineas/{lineaId}")
    Call<ApiResponse<LineaMovil>> obtenerLinea(@Path("lineaId") int lineaId);

    /**
     * Crear una nueva línea para un usuario
     */
    @POST("usuarios/{id}/lineas")
    Call<ApiResponse<LineaMovil>> crearLinea(
            @Path("id") int id,
            @Body LineaMovil linea
    );

    /**
     * Actualizar una línea específica
     */
    @PUT("lineas/{lineaId}")
    Call<ApiResponse<LineaMovil>> actualizarLinea(
            @Path("lineaId") int lineaId,
            @Body LineaMovil datos
    );

    /**
     * Desactivar una línea específica
     */
    @DELETE("lineas/{lineaId}")
    Call<ApiResponse<Map<String, Object>>> desactivarLinea(@Path("lineaId") int lineaId);

    // === ENDPOINTS DE CUPOS ===

    /**
     * Obtener todos los cupos de una línea
     */
    @GET("lineas/{lineaId}/cupos")
    Call<ApiResponse<List<Cupo>>> obtenerCupos(
            @Path("lineaId") int lineaId,
            @Query("limit") Integer limite,
            @Query("offset") Integer offset,
            @Query("estado") String estado
    );

    /**
     * Crear un cupo (recarga) para una línea
     */
    @POST("lineas/{lineaId}/cupos")
    Call<ApiResponse<Cupo>> crearCupo(
            @Path("lineaId") int lineaId,
            @Body CupoRequest cupo
    );

    /**
     * Obtener el cupo activo de una línea
     */
    @GET("lineas/{lineaId}/cupos/activo")
    Call<ApiResponse<Cupo>> obtenerCupoActivo(@Path("lineaId") int lineaId);

    /**
     * Obtener un cupo específico
     */
    @GET("cupos/{cupoId}")
    Call<ApiResponse<Cupo>> obtenerCupo(@Path("cupoId") int cupoId);

    /**
     * Actualizar un cupo específico
     */
    @PUT("cupos/{cupoId}")
    Call<ApiResponse<Cupo>> actualizarCupo(
            @Path("cupoId") int cupoId,
            @Body CupoRequest datos
    );

    /**
     * Desactivar un cupo específico
     */
    @DELETE("cupos/{cupoId}")
    Call<ApiResponse<Map<String, Object>>> desactivarCupo(@Path("cupoId") int cupoId);

    // === ENDPOINTS DE LÍNEAS PREPAGO/POSTPAGO ===

    /**
     * Obtener línea prepago de un usuario por ID
     */
    @GET("usuarios/{id}/lineas/prepago")
    Call<ApiResponse<LineaMovil>> obtenerLineaPrepago(@Path("id") int id);

    /**
     * Obtener línea postpago de un usuario por ID
     */
    @GET("usuarios/{id}/lineas/postpago")
    Call<ApiResponse<LineaMovil>> obtenerLineaPostpago(@Path("id") int id);

    /**
     * Agregar línea prepago a un usuario
     */
    @POST("usuarios/{id}/lineas/prepago")
    Call<ApiResponse<LineaMovil>> agregarLineaPrepago(
            @Path("id") int id,
            @Body LineaPrepagoRequest linea
    );

    /**
     * Agregar línea postpago a un usuario
     */
    @POST("usuarios/{id}/lineas/postpago")
    Call<ApiResponse<LineaMovil>> agregarLineaPostpago(
            @Path("id") int id,
            @Body LineaPostpagoRequest linea
    );

    /**
     * Recargar línea prepago
     */
    @POST("usuarios/{id}/lineas/prepago/recargar")
    Call<ApiResponse<LineaMovil>> recargarLineaPrepago(
            @Path("id") int id,
            @Body LineaPrepagoRequest recarga
    );

    /**
     * Recargar línea postpago
     */
    @POST("usuarios/{id}/lineas/postpago/recargar")
    Call<ApiResponse<LineaMovil>> recargarLineaPostpago(
            @Path("id") int id,
            @Body LineaPostpagoRequest recarga
    );

    /**
     * Obtener historial de línea prepago
     */
    @GET("usuarios/{id}/lineas/prepago/historial")
    Call<ApiResponse<List<Cupo>>> obtenerHistorialPrepago(
            @Path("id") int id,
            @Query("limit") Integer limite,
            @Query("offset") Integer offset
    );

    /**
     * Obtener historial de línea postpago
     */
    @GET("usuarios/{id}/lineas/postpago/historial")
    Call<ApiResponse<List<Cupo>>> obtenerHistorialPostpago(
            @Path("id") int id,
            @Query("limit") Integer limite,
            @Query("offset") Integer offset
    );

    // === ENDPOINTS ADICIONALES ===

    /**
     * Verificar estado de la API
     */
    @GET("health")
    Call<ApiResponse<Map<String, Object>>> verificarSalud();

    /**
     * Obtener estadísticas generales
     */
    @GET("estadisticas")
    Call<ApiResponse<Map<String, Object>>> obtenerEstadisticas();
}
