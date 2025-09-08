package com.example.pruebaapp.data.model;

public class CupoRequest {
    private double saldo;
    private double datos;
    private String plataforma; // "prepago" | "postpago"
    private String observaciones;

    // Constructor vacío para Gson
    public CupoRequest() {}

    // Constructor completo
    public CupoRequest(double saldo, double datos, String plataforma, String observaciones) {
        this.saldo = saldo;
        this.datos = datos;
        this.plataforma = plataforma;
        this.observaciones = observaciones;
    }

    // Constructor sin observaciones
    public CupoRequest(double saldo, double datos, String plataforma) {
        this.saldo = saldo;
        this.datos = datos;
        this.plataforma = plataforma;
    }

    // Getters y Setters
    public double getSaldo() { return saldo; }
    public void setSaldo(double saldo) { this.saldo = saldo; }

    public double getDatos() { return datos; }
    public void setDatos(double datos) { this.datos = datos; }

    public String getPlataforma() { return plataforma; }
    public void setPlataforma(String plataforma) { this.plataforma = plataforma; }

    public String getObservaciones() { return observaciones; }
    public void setObservaciones(String observaciones) { this.observaciones = observaciones; }

    @Override
    public String toString() {
        return "CupoRequest{" +
                "saldo=" + saldo +
                ", datos=" + datos +
                ", plataforma='" + plataforma + '\'' +
                ", observaciones='" + observaciones + '\'' +
                '}';
    }
}
