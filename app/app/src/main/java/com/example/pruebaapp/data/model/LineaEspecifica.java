package com.example.pruebaapp.data.model;

import com.google.gson.annotations.SerializedName;

public class LineaEspecifica {
    private String numero;
    private String operadora;
    
    @SerializedName("cupo_activo")
    private CupoActivo cupoActivo;

    // Constructor vacío para Gson
    public LineaEspecifica() {}

    // Constructor completo
    public LineaEspecifica(String numero, String operadora, CupoActivo cupoActivo) {
        this.numero = numero;
        this.operadora = operadora;
        this.cupoActivo = cupoActivo;
    }

    // Getters y Setters
    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public String getOperadora() { return operadora; }
    public void setOperadora(String operadora) { this.operadora = operadora; }

    public CupoActivo getCupoActivo() { return cupoActivo; }
    public void setCupoActivo(CupoActivo cupoActivo) { this.cupoActivo = cupoActivo; }

    @Override
    public String toString() {
        return "LineaEspecifica{" +
                "numero='" + numero + '\'' +
                ", operadora='" + operadora + '\'' +
                ", cupoActivo=" + cupoActivo +
                '}';
    }
}