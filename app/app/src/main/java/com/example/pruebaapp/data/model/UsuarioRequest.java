package com.example.pruebaapp.data.model;

import com.google.gson.annotations.SerializedName;

public class UsuarioRequest {
    private String nombre;
    private String mail;
    
    @SerializedName("numero_movil")
    private String numeroMovil;

    // Constructor vacío para Gson
    public UsuarioRequest() {}

    // Constructor completo
    public UsuarioRequest(String nombre, String mail, String numeroMovil) {
        this.nombre = nombre;
        this.mail = mail;
        this.numeroMovil = numeroMovil;
    }

    // Getters y Setters
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getMail() { return mail; }
    public void setMail(String mail) { this.mail = mail; }

    public String getNumeroMovil() { return numeroMovil; }
    public void setNumeroMovil(String numeroMovil) { this.numeroMovil = numeroMovil; }

    @Override
    public String toString() {
        return "UsuarioRequest{" +
                "nombre='" + nombre + '\'' +
                ", mail='" + mail + '\'' +
                ", numeroMovil='" + numeroMovil + '\'' +
                '}';
    }
}
