package com.example.pruebaapp.data.local.dao;

import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;
import androidx.room.Update;
import androidx.lifecycle.LiveData;
import com.example.pruebaapp.data.local.entity.LineaMovilEntity;
import java.util.List;

/**
 * DAO para operaciones de Línea Móvil en la base de datos local
 */
@Dao
public interface LineaMovilDao {
    
    /**
     * Insertar o actualizar línea móvil
     */
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertOrUpdate(LineaMovilEntity linea);
    
    /**
     * Insertar o actualizar múltiples líneas
     */
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertOrUpdateAll(List<LineaMovilEntity> lineas);
    
    /**
     * Obtener línea por ID
     */
    @Query("SELECT * FROM lineas_movil WHERE id = :id")
    LiveData<LineaMovilEntity> getLineaById(int id);
    
    /**
     * Obtener línea por ID (síncrono)
     */
    @Query("SELECT * FROM lineas_movil WHERE id = :id")
    LineaMovilEntity getLineaByIdSync(int id);
    
    /**
     * Obtener líneas por usuario ID
     */
    @Query("SELECT * FROM lineas_movil WHERE usuario_id = :usuarioId ORDER BY plataforma ASC")
    LiveData<List<LineaMovilEntity>> getLineasByUsuario(int usuarioId);
    
    /**
     * Obtener líneas por usuario ID (síncrono)
     */
    @Query("SELECT * FROM lineas_movil WHERE usuario_id = :usuarioId ORDER BY plataforma ASC")
    List<LineaMovilEntity> getLineasByUsuarioSync(int usuarioId);
    
    /**
     * Obtener línea prepago de un usuario
     */
    @Query("SELECT * FROM lineas_movil WHERE usuario_id = :usuarioId AND plataforma = 'prepago' AND activa = 1 LIMIT 1")
    LiveData<LineaMovilEntity> getLineaPrepago(int usuarioId);
    
    /**
     * Obtener línea prepago de un usuario (síncrono)
     */
    @Query("SELECT * FROM lineas_movil WHERE usuario_id = :usuarioId AND plataforma = 'prepago' AND activa = 1 LIMIT 1")
    LineaMovilEntity getLineaPrepagoSync(int usuarioId);
    
    /**
     * Obtener línea postpago de un usuario
     */
    @Query("SELECT * FROM lineas_movil WHERE usuario_id = :usuarioId AND plataforma = 'postpago' AND activa = 1 LIMIT 1")
    LiveData<LineaMovilEntity> getLineaPostpago(int usuarioId);
    
    /**
     * Obtener línea postpago de un usuario (síncrono)
     */
    @Query("SELECT * FROM lineas_movil WHERE usuario_id = :usuarioId AND plataforma = 'postpago' AND activa = 1 LIMIT 1")
    LineaMovilEntity getLineaPostpagoSync(int usuarioId);
    
    /**
     * Obtener línea por número móvil
     */
    @Query("SELECT * FROM lineas_movil WHERE numero_movil = :numeroMovil")
    LiveData<LineaMovilEntity> getLineaByNumero(String numeroMovil);
    
    /**
     * Obtener líneas activas
     */
    @Query("SELECT * FROM lineas_movil WHERE activa = 1 ORDER BY usuario_id, plataforma ASC")
    LiveData<List<LineaMovilEntity>> getLineasActivas();
    
    /**
     * Actualizar timestamp de caché
     */
    @Query("UPDATE lineas_movil SET last_updated = :timestamp WHERE id = :id")
    void updateCacheTimestamp(int id, long timestamp);
    
    /**
     * Eliminar línea
     */
    @Query("DELETE FROM lineas_movil WHERE id = :id")
    void deleteLinea(int id);
    
    /**
     * Eliminar líneas de un usuario
     */
    @Query("DELETE FROM lineas_movil WHERE usuario_id = :usuarioId")
    void deleteLineasByUsuario(int usuarioId);
    
    /**
     * Eliminar todas las líneas
     */
    @Query("DELETE FROM lineas_movil")
    void deleteAllLineas();
    
    /**
     * Eliminar caché expirado
     */
    @Query("DELETE FROM lineas_movil WHERE last_updated < :expiredTimestamp")
    void deleteExpiredCache(long expiredTimestamp);
    
    /**
     * Verificar si existe línea en caché
     */
    @Query("SELECT COUNT(*) FROM lineas_movil WHERE id = :id AND is_cached = 1")
    int isLineaCached(int id);
    
    /**
     * Obtener timestamp de última actualización
     */
    @Query("SELECT last_updated FROM lineas_movil WHERE id = :id")
    Long getLastUpdated(int id);
}
