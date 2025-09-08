package com.example.pruebaapp.data.local.dao;

import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;
import androidx.room.Update;
import androidx.lifecycle.LiveData;
import com.example.pruebaapp.data.local.entity.UsuarioEntity;
import java.util.List;

/**
 * DAO para operaciones de Usuario en la base de datos local
 */
@Dao
public interface UsuarioDao {
    
    /**
     * Insertar o actualizar usuario
     */
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertOrUpdate(UsuarioEntity usuario);
    
    /**
     * Insertar o actualizar múltiples usuarios
     */
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertOrUpdateAll(List<UsuarioEntity> usuarios);
    
    /**
     * Obtener usuario por ID
     */
    @Query("SELECT * FROM usuarios WHERE id = :id")
    LiveData<UsuarioEntity> getUsuarioById(int id);
    
    /**
     * Obtener usuario por ID (síncrono)
     */
    @Query("SELECT * FROM usuarios WHERE id = :id")
    UsuarioEntity getUsuarioByIdSync(int id);
    
    /**
     * Obtener todos los usuarios
     */
    @Query("SELECT * FROM usuarios ORDER BY nombre ASC")
    LiveData<List<UsuarioEntity>> getAllUsuarios();
    
    /**
     * Obtener usuarios activos
     */
    @Query("SELECT * FROM usuarios WHERE activo = 1 ORDER BY nombre ASC")
    LiveData<List<UsuarioEntity>> getUsuariosActivos();
    
    /**
     * Buscar usuarios por nombre
     */
    @Query("SELECT * FROM usuarios WHERE nombre LIKE '%' || :query || '%' ORDER BY nombre ASC")
    LiveData<List<UsuarioEntity>> searchUsuarios(String query);
    
    /**
     * Actualizar timestamp de caché
     */
    @Query("UPDATE usuarios SET last_updated = :timestamp WHERE id = :id")
    void updateCacheTimestamp(int id, long timestamp);
    
    /**
     * Eliminar usuario
     */
    @Query("DELETE FROM usuarios WHERE id = :id")
    void deleteUsuario(int id);
    
    /**
     * Eliminar todos los usuarios
     */
    @Query("DELETE FROM usuarios")
    void deleteAllUsuarios();
    
    /**
     * Eliminar caché expirado
     */
    @Query("DELETE FROM usuarios WHERE last_updated < :expiredTimestamp")
    void deleteExpiredCache(long expiredTimestamp);
    
    /**
     * Verificar si existe usuario en caché
     */
    @Query("SELECT COUNT(*) FROM usuarios WHERE id = :id AND is_cached = 1")
    int isUsuarioCached(int id);
    
    /**
     * Obtener timestamp de última actualización
     */
    @Query("SELECT last_updated FROM usuarios WHERE id = :id")
    Long getLastUpdated(int id);
}
