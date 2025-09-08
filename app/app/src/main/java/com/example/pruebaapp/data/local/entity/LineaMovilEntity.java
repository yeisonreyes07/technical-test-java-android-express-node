package com.example.pruebaapp.data.local.entity;

import androidx.room.Entity;
import androidx.room.PrimaryKey;
import androidx.room.ColumnInfo;
import androidx.room.ForeignKey;
import androidx.room.Index;
import androidx.room.Ignore;
import java.util.Date;

/**
 * Entidad de Línea Móvil para la base de datos local
 */
@Entity(
    tableName = "lineas_movil",
    foreignKeys = @ForeignKey(
        entity = UsuarioEntity.class,
        parentColumns = "id",
        childColumns = "usuario_id",
        onDelete = ForeignKey.CASCADE
    ),
    indices = {@Index("usuario_id")}
)
public class LineaMovilEntity {
    
    @PrimaryKey
    @ColumnInfo(name = "id")
    private int id;
    
    @ColumnInfo(name = "usuario_id")
    private int usuarioId;
    
    @ColumnInfo(name = "numero_movil")
    private String numeroMovil;
    
    @ColumnInfo(name = "plataforma")
    private String plataforma;
    
    @ColumnInfo(name = "activa")
    private boolean activa;
    
    @ColumnInfo(name = "fecha_activacion")
    private Date fechaActivacion;
    
    @ColumnInfo(name = "last_updated")
    private Date lastUpdated;
    
    @ColumnInfo(name = "is_cached")
    private boolean isCached;
    
    // Constructor por defecto
    public LineaMovilEntity() {}
    
    // Constructor completo
    @Ignore
    public LineaMovilEntity(int id, int usuarioId, String numeroMovil, String plataforma, 
                           boolean activa, Date fechaActivacion) {
        this.id = id;
        this.usuarioId = usuarioId;
        this.numeroMovil = numeroMovil;
        this.plataforma = plataforma;
        this.activa = activa;
        this.fechaActivacion = fechaActivacion;
        this.lastUpdated = new Date();
        this.isCached = true;
    }
    
    // Getters y Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    
    public int getUsuarioId() { return usuarioId; }
    public void setUsuarioId(int usuarioId) { this.usuarioId = usuarioId; }
    
    public String getNumeroMovil() { return numeroMovil; }
    public void setNumeroMovil(String numeroMovil) { this.numeroMovil = numeroMovil; }
    
    public String getPlataforma() { return plataforma; }
    public void setPlataforma(String plataforma) { this.plataforma = plataforma; }
    
    public boolean isActiva() { return activa; }
    public void setActiva(boolean activa) { this.activa = activa; }
    
    public Date getFechaActivacion() { return fechaActivacion; }
    public void setFechaActivacion(Date fechaActivacion) { this.fechaActivacion = fechaActivacion; }
    
    public Date getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(Date lastUpdated) { this.lastUpdated = lastUpdated; }
    
    public boolean isCached() { return isCached; }
    public void setCached(boolean cached) { isCached = cached; }
    
    /**
     * Verificar si el caché está expirado (más de 5 minutos)
     */
    public boolean isCacheExpired() {
        if (lastUpdated == null) return true;
        long diffInMinutes = (System.currentTimeMillis() - lastUpdated.getTime()) / (1000 * 60);
        return diffInMinutes > 5;
    }
    
    /**
     * Actualizar timestamp de caché
     */
    public void updateCacheTimestamp() {
        this.lastUpdated = new Date();
    }
}
