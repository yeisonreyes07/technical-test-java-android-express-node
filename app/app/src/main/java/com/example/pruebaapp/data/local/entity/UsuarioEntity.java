package com.example.pruebaapp.data.local.entity;

import androidx.room.Entity;
import androidx.room.PrimaryKey;
import androidx.room.ColumnInfo;
import androidx.room.Ignore;
import java.util.Date;

/**
 * Entidad de Usuario para la base de datos local
 */
@Entity(tableName = "usuarios")
public class UsuarioEntity {
    
    @PrimaryKey
    @ColumnInfo(name = "id")
    private int id;
    
    @ColumnInfo(name = "nombre")
    private String nombre;
    
    @ColumnInfo(name = "mail")
    private String mail;
    
    @ColumnInfo(name = "fecha_registro")
    private Date fechaRegistro;
    
    @ColumnInfo(name = "ultima_conexion")
    private Date ultimaConexion;
    
    @ColumnInfo(name = "activo")
    private boolean activo;
    
    @ColumnInfo(name = "last_updated")
    private Date lastUpdated;
    
    @ColumnInfo(name = "is_cached")
    private boolean isCached;
    
    // Constructor por defecto
    public UsuarioEntity() {}
    
    // Constructor completo
    @Ignore
    public UsuarioEntity(int id, String nombre, String mail, Date fechaRegistro, 
                        Date ultimaConexion, boolean activo) {
        this.id = id;
        this.nombre = nombre;
        this.mail = mail;
        this.fechaRegistro = fechaRegistro;
        this.ultimaConexion = ultimaConexion;
        this.activo = activo;
        this.lastUpdated = new Date();
        this.isCached = true;
    }
    
    // Getters y Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    
    public String getMail() { return mail; }
    public void setMail(String mail) { this.mail = mail; }
    
    public Date getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(Date fechaRegistro) { this.fechaRegistro = fechaRegistro; }
    
    public Date getUltimaConexion() { return ultimaConexion; }
    public void setUltimaConexion(Date ultimaConexion) { this.ultimaConexion = ultimaConexion; }
    
    public boolean isActivo() { return activo; }
    public void setActivo(boolean activo) { this.activo = activo; }
    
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
