package com.example.pruebaapp.data.local.dao;

import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;
import androidx.room.Update;
import androidx.lifecycle.LiveData;
import com.example.pruebaapp.data.local.entity.CupoEntity;
import java.util.List;

/**
 * DAO para operaciones de Cupo en la base de datos local
 */
@Dao
public interface CupoDao {
    
    /**
     * Insertar o actualizar cupo
     */
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertOrUpdate(CupoEntity cupo);
    
    /**
     * Insertar o actualizar múltiples cupos
     */
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertOrUpdateAll(List<CupoEntity> cupos);
    
    /**
     * Obtener cupo por ID
     */
    @Query("SELECT * FROM cupos WHERE id = :id")
    LiveData<CupoEntity> getCupoById(int id);
    
    /**
     * Obtener cupo por ID (síncrono)
     */
    @Query("SELECT * FROM cupos WHERE id = :id")
    CupoEntity getCupoByIdSync(int id);
    
    /**
     * Obtener cupo activo de una línea
     */
    @Query("SELECT * FROM cupos WHERE linea_id = :lineaId AND activo = 1 ORDER BY fecha_actualizacion DESC LIMIT 1")
    LiveData<CupoEntity> getCupoActivo(int lineaId);
    
    /**
     * Obtener cupo activo de una línea (síncrono)
     */
    @Query("SELECT * FROM cupos WHERE linea_id = :lineaId AND activo = 1 ORDER BY fecha_actualizacion DESC LIMIT 1")
    CupoEntity getCupoActivoSync(int lineaId);
    
    /**
     * Obtener historial de cupos de una línea
     */
    @Query("SELECT * FROM cupos WHERE linea_id = :lineaId ORDER BY fecha_actualizacion DESC LIMIT :limit OFFSET :offset")
    LiveData<List<CupoEntity>> getHistorialCupos(int lineaId, int limit, int offset);
    
    /**
     * Obtener historial de cupos de una línea (síncrono)
     */
    @Query("SELECT * FROM cupos WHERE linea_id = :lineaId ORDER BY fecha_actualizacion DESC LIMIT :limit OFFSET :offset")
    List<CupoEntity> getHistorialCuposSync(int lineaId, int limit, int offset);
    
    /**
     * Obtener todos los cupos de una línea
     */
    @Query("SELECT * FROM cupos WHERE linea_id = :lineaId ORDER BY fecha_actualizacion DESC")
    LiveData<List<CupoEntity>> getAllCuposByLinea(int lineaId);
    
    /**
     * Obtener cupos por estado
     */
    @Query("SELECT * FROM cupos WHERE estado = :estado ORDER BY fecha_actualizacion DESC")
    LiveData<List<CupoEntity>> getCuposByEstado(String estado);
    
    /**
     * Obtener cupos próximos a vencer
     */
    @Query("SELECT * FROM cupos WHERE fecha_vencimiento IS NOT NULL AND fecha_vencimiento > :now AND fecha_vencimiento <= :expiryDate ORDER BY fecha_vencimiento ASC")
    LiveData<List<CupoEntity>> getCuposProximosAVencer(long now, long expiryDate);
    
    /**
     * Obtener cupos vencidos
     */
    @Query("SELECT * FROM cupos WHERE fecha_vencimiento IS NOT NULL AND fecha_vencimiento < :now ORDER BY fecha_vencimiento DESC")
    LiveData<List<CupoEntity>> getCuposVencidos(long now);
    
    /**
     * Actualizar timestamp de caché
     */
    @Query("UPDATE cupos SET last_updated = :timestamp WHERE id = :id")
    void updateCacheTimestamp(int id, long timestamp);
    
    /**
     * Eliminar cupo
     */
    @Query("DELETE FROM cupos WHERE id = :id")
    void deleteCupo(int id);
    
    /**
     * Eliminar cupos de una línea
     */
    @Query("DELETE FROM cupos WHERE linea_id = :lineaId")
    void deleteCuposByLinea(int lineaId);
    
    /**
     * Eliminar todos los cupos
     */
    @Query("DELETE FROM cupos")
    void deleteAllCupos();
    
    /**
     * Eliminar caché expirado
     */
    @Query("DELETE FROM cupos WHERE last_updated < :expiredTimestamp")
    void deleteExpiredCache(long expiredTimestamp);
    
    /**
     * Verificar si existe cupo en caché
     */
    @Query("SELECT COUNT(*) FROM cupos WHERE id = :id AND is_cached = 1")
    int isCupoCached(int id);
    
    /**
     * Obtener timestamp de última actualización
     */
    @Query("SELECT last_updated FROM cupos WHERE id = :id")
    Long getLastUpdated(int id);
    
    /**
     * Obtener estadísticas de cupos
     */
    @Query("SELECT COUNT(*) FROM cupos WHERE activo = 1")
    int getCuposActivosCount();
    
    @Query("SELECT COUNT(*) FROM cupos WHERE fecha_vencimiento IS NOT NULL AND fecha_vencimiento < :now")
    int getCuposVencidosCount(long now);
    
    @Query("SELECT SUM(saldo) FROM cupos WHERE activo = 1")
    double getSaldoTotal();
    
    @Query("SELECT SUM(datos) FROM cupos WHERE activo = 1")
    double getDatosTotal();
}
