package com.example.pruebaapp.data.model;

import com.google.gson.annotations.SerializedName;

public class LineaPostpagoRequest {
    private String numero;
    private String operadora;
    private double saldo;
    private double datos;
    private String observaciones;

    // Constructor vacío para Gson
    public LineaPostpagoRequest() {}

    // Constructor completo
    public LineaPostpagoRequest(String numero, String operadora, double saldo, double datos, String observaciones) {
        this.numero = numero;
        this.operadora = operadora;
        this.saldo = saldo;
        this.datos = datos;
        this.observaciones = observaciones;
    }

    // Getters y Setters
    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public String getOperadora() { return operadora; }
    public void setOperadora(String operadora) { this.operadora = operadora; }

    public double getSaldo() { return saldo; }
    public void setSaldo(double saldo) { this.saldo = saldo; }

    public double getDatos() { return datos; }
    public void setDatos(double datos) { this.datos = datos; }

    public String getObservaciones() { return observaciones; }
    public void setObservaciones(String observaciones) { this.observaciones = observaciones; }

    @Override
    public String toString() {
        return "LineaPostpagoRequest{" +
                "numero='" + numero + '\'' +
                ", operadora='" + operadora + '\'' +
                ", saldo=" + saldo +
                ", datos=" + datos +
                ", observaciones='" + observaciones + '\'' +
                '}';
    }
}