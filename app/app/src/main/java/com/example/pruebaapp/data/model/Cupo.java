package com.example.pruebaapp.data.model;

import com.google.gson.annotations.SerializedName;

public class Cupo {
    private int id;
    
    @SerializedName("linea_id")
    private int lineaId;
    
    private double saldo;
    
    @SerializedName("saldo_formateado")
    private String saldoFormateado;
    
    private double datos;
    
    @SerializedName("datos_formateados")
    private String datosFormateados;
    
    @SerializedName("fecha_actualizacion")
    private String fechaActualizacion;
    
    @SerializedName("fecha_recarga")
    private String fechaRecarga;
    
    @SerializedName("fecha_vencimiento")
    private String fechaVencimiento;
    
    private String estado; // "Vigente" | "Vencido" | "Próximo a vencer" | "Sin vencimiento" | "Inactivo"
    
    @SerializedName("dias_para_vencer")
    private Integer diasParaVencer;
    
    private boolean activo;
    private String observaciones;

    // Constructor vacío para Gson
    public Cupo() {}

    // Constructor completo
    public Cupo(int id, int lineaId, double saldo, String saldoFormateado, double datos, 
                String datosFormateados, String fechaActualizacion, String fechaRecarga, 
                String fechaVencimiento, String estado, Integer diasParaVencer, 
                boolean activo, String observaciones) {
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

    public String getFechaActualizacion() { return fechaActualizacion; }
    public void setFechaActualizacion(String fechaActualizacion) { this.fechaActualizacion = fechaActualizacion; }

    public String getFechaRecarga() { return fechaRecarga; }
    public void setFechaRecarga(String fechaRecarga) { this.fechaRecarga = fechaRecarga; }

    public String getFechaVencimiento() { return fechaVencimiento; }
    public void setFechaVencimiento(String fechaVencimiento) { this.fechaVencimiento = fechaVencimiento; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public Integer getDiasParaVencer() { return diasParaVencer; }
    public void setDiasParaVencer(Integer diasParaVencer) { this.diasParaVencer = diasParaVencer; }

    public boolean isActivo() { return activo; }
    public void setActivo(boolean activo) { this.activo = activo; }

    public String getObservaciones() { return observaciones; }
    public void setObservaciones(String observaciones) { this.observaciones = observaciones; }

    // Método útil para calcular porcentaje de datos usados
    public int getDataUsagePercentage() {
        if (datos <= 0) return 0;
        // Asumiendo que los datos son MB y calculamos el porcentaje basado en un total típico
        double totalMB = 5600; // 5GB como referencia
        return (int) Math.min(100, (datos / totalMB) * 100);
    }

    @Override
    public String toString() {
        return "Cupo{" +
                "id=" + id +
                ", lineaId=" + lineaId +
                ", saldo=" + saldo +
                ", saldoFormateado='" + saldoFormateado + '\'' +
                ", datos=" + datos +
                ", datosFormateados='" + datosFormateados + '\'' +
                ", fechaActualizacion='" + fechaActualizacion + '\'' +
                ", fechaVencimiento='" + fechaVencimiento + '\'' +
                ", estado='" + estado + '\'' +
                ", diasParaVencer=" + diasParaVencer +
                ", activo=" + activo +
                '}';
    }
}
