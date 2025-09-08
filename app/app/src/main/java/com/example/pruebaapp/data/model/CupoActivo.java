package com.example.pruebaapp.data.model;

import com.google.gson.annotations.SerializedName;

public class CupoActivo {
    private int id;
    private double saldo;
    
    @SerializedName("saldo_formateado")
    private String saldoFormateado;
    
    private double datos;
    
    @SerializedName("datos_formateados")
    private String datosFormateados;
    
    @SerializedName("fecha_recarga")
    private String fechaRecarga;
    
    @SerializedName("fecha_vencimiento")
    private String fechaVencimiento;
    
    private String estado; // "Vigente" | "Vencido" | "Próximo a vencer" | "Sin vencimiento" | "Inactivo"
    
    @SerializedName("dias_para_vencer")
    private Integer diasParaVencer;

    // Constructor vacío para Gson
    public CupoActivo() {}

    // Constructor completo
    public CupoActivo(int id, double saldo, String saldoFormateado, double datos, String datosFormateados,
                      String fechaRecarga, String fechaVencimiento, String estado, Integer diasParaVencer) {
        this.id = id;
        this.saldo = saldo;
        this.saldoFormateado = saldoFormateado;
        this.datos = datos;
        this.datosFormateados = datosFormateados;
        this.fechaRecarga = fechaRecarga;
        this.fechaVencimiento = fechaVencimiento;
        this.estado = estado;
        this.diasParaVencer = diasParaVencer;
    }

    // Getters y Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public double getSaldo() { return saldo; }
    public void setSaldo(double saldo) { this.saldo = saldo; }

    public String getSaldoFormateado() { return saldoFormateado; }
    public void setSaldoFormateado(String saldoFormateado) { this.saldoFormateado = saldoFormateado; }

    public double getDatos() { return datos; }
    public void setDatos(double datos) { this.datos = datos; }

    public String getDatosFormateados() { return datosFormateados; }
    public void setDatosFormateados(String datosFormateados) { this.datosFormateados = datosFormateados; }

    public String getFechaRecarga() { return fechaRecarga; }
    public void setFechaRecarga(String fechaRecarga) { this.fechaRecarga = fechaRecarga; }

    public String getFechaVencimiento() { return fechaVencimiento; }
    public void setFechaVencimiento(String fechaVencimiento) { this.fechaVencimiento = fechaVencimiento; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public Integer getDiasParaVencer() { return diasParaVencer; }
    public void setDiasParaVencer(Integer diasParaVencer) { this.diasParaVencer = diasParaVencer; }

    @Override
    public String toString() {
        return "CupoActivo{" +
                "id=" + id +
                ", saldo=" + saldo +
                ", saldoFormateado='" + saldoFormateado + '\'' +
                ", datos=" + datos +
                ", datosFormateados='" + datosFormateados + '\'' +
                ", fechaRecarga='" + fechaRecarga + '\'' +
                ", fechaVencimiento='" + fechaVencimiento + '\'' +
                ", estado='" + estado + '\'' +
                ", diasParaVencer=" + diasParaVencer +
                '}';
    }
}