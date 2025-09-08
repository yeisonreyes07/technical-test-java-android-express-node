package com.example.pruebaapp.data.model;

import com.google.gson.annotations.SerializedName;

public class Linea {
    private String tipo; // "prepago" | "postpago"
    private String numero;
    private String operadora;

    // Constructor vacío para Gson
    public Linea() {}

    // Constructor completo
    public Linea(String tipo, String numero, String operadora) {
        this.tipo = tipo;
        this.numero = numero;
        this.operadora = operadora;
    }

    // Getters y Setters
    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public String getOperadora() { return operadora; }
    public void setOperadora(String operadora) { this.operadora = operadora; }

    @Override
    public String toString() {
        return "Linea{" +
                "tipo='" + tipo + '\'' +
                ", numero='" + numero + '\'' +
                ", operadora='" + operadora + '\'' +
                '}';
    }
}