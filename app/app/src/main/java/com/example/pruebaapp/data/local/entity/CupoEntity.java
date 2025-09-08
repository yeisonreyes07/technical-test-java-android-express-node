package com.example.pruebaapp.data.local.entity;

import androidx.room.Entity;
import androidx.room.PrimaryKey;
import androidx.room.ColumnInfo;
import androidx.room.ForeignKey;
import androidx.room.Index;
import androidx.room.Ignore;
import java.util.Date;

/**
 * Entidad de Cupo para la base de datos local
 */
@Entity(
    tableName = "cupos",
    foreignKeys = @ForeignKey(
        entity = LineaMovilEntity.class,
        parentColumns = "id",
        childColumns = "linea_id",
        onDelete = ForeignKey.CASCADE
    ),
    indices = {@Index("linea_id")}
)
public class CupoEntity {
    
    @PrimaryKey
    @ColumnInfo(name = "id")
    private int id;
    
    @ColumnInfo(name = "linea_id")
    private int lineaId;
    
    @ColumnInfo(name = "saldo")
    private double saldo;
    
    @ColumnInfo(name = "saldo_formateado")
    private String saldoFormateado;
    
    @ColumnInfo(name = "datos")
    private double datos;
    
    @ColumnInfo(name = "datos_formateados")
    private String datosFormateados;
    
    @ColumnInfo(name = "fecha_actualizacion")
    private Date fechaActualizacion;
    
    @ColumnInfo(name = "fecha_recarga")
    private Date fechaRecarga;
    
    @ColumnInfo(name = "fecha_vencimiento")
    private Date fechaVencimiento;
    
    @ColumnInfo(name = "estado")
    private String estado;
    
    @ColumnInfo(name = "dias_para_vencer")
    private Integer diasParaVencer;
    
    @ColumnInfo(name = "activo")
    private boolean activo;
    
    @ColumnInfo(name = "observaciones")
    private String observaciones;
    
    @ColumnInfo(name = "last_updated")
    private Date lastUpdated;
    
    @ColumnInfo(name = "is_cached")
    private boolean isCached;
    
    // Constructor por defecto
    public CupoEntity() {}
    
    // Constructor completo
    @Ignore
    public CupoEntity(int id, int lineaId, double saldo, String saldoFormateado, 
                     double datos, String datosFormateados, Date fechaActualizacion, 
                     Date fechaRecarga, Date fechaVencimiento, String estado, 
                     Integer diasParaVencer, boolean activo, String observaciones) {
        this.id = id;
        this.lineaId = lineaId;
        this.saldo = saldo;
        this.saldoFormateado = saldoFormateado;
        this.datos = datos;
        this.datosFormateados = datosFormateados;
        this.fechaActualizacion = fechaActualizacion;
        this.fechaRecarga = fechaRecarga;
        this.fechaVencimiento = fechaVencimiento;
        this.estado = estado;
        this.diasParaVencer = diasParaVencer;
        this.activo = activo;
        this.observaciones = observaciones;
        this.lastUpdated = new Date();
        this.isCached = true;
    }
    
    // Getters y Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    
    public int getLineaId() { return lineaId; }
    public void setLineaId(int lineaId) { this.lineaId = lineaId; }
    
    public double getSaldo() { return saldo; }
    public void setSaldo(double saldo) { this.saldo = saldo; }
    
    public String getSaldoFormateado() { return saldoFormateado; }
    public void setSaldoFormateado(String saldoFormateado) { this.saldoFormateado = saldoFormateado; }
    
    public double getDatos() { return datos; }
    public void setDatos(double datos) { this.datos = datos; }
    
    public String getDatosFormateados() { return datosFormateados; }
    public void setDatosFormateados(String datosFormateados) { this.datosFormateados = datosFormateados; }
    
    public Date getFechaActualizacion() { return fechaActualizacion; }
    public void setFechaActualizacion(Date fechaActualizacion) { this.fechaActualizacion = fechaActualizacion; }
    
    public Date getFechaRecarga() { return fechaRecarga; }
    public void setFechaRecarga(Date fechaRecarga) { this.fechaRecarga = fechaRecarga; }
    
    public Date getFechaVencimiento() { return fechaVencimiento; }
    public void setFechaVencimiento(Date fechaVencimiento) { this.fechaVencimiento = fechaVencimiento; }
    
    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
    
    public Integer getDiasParaVencer() { return diasParaVencer; }
    public void setDiasParaVencer(Integer diasParaVencer) { this.diasParaVencer = diasParaVencer; }
    
    public boolean isActivo() { return activo; }
    public void setActivo(boolean activo) { this.activo = activo; }
    
    public String getObservaciones() { return observaciones; }
    public void setObservaciones(String observaciones) { this.observaciones = observaciones; }
    
    public Date getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(Date lastUpdated) { this.lastUpdated = lastUpdated; }
    
    public boolean isCached() { return isCached; }
    public void setCached(boolean cached) { isCached = cached; }
    
    /**
     * Verificar si el caché está expirado (más de 2 minutos para cupos)
     */
    public boolean isCacheExpired() {
        if (lastUpdated == null) return true;
        long diffInMinutes = (System.currentTimeMillis() - lastUpdated.getTime()) / (1000 * 60);
        return diffInMinutes > 2; // Cupos se actualizan más frecuentemente
    }
    
    /**
     * Actualizar timestamp de caché
     */
    public void updateCacheTimestamp() {
        this.lastUpdated = new Date();
    }
}
