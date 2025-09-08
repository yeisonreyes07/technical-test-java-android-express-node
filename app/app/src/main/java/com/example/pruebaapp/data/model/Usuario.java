package com.example.pruebaapp.data.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class Usuario {
    private int id;
    private String nombre;
    private String mail;
    
    // Lista de líneas móviles del usuario
    private List<LineaMovil> lineas;
    
    @SerializedName("fecha_registro")
    private String fechaRegistro;
    
    @SerializedName("ultima_conexion")
    private String ultimaConexion;
    
    private boolean activo;

    // Constructor vacío para Gson
    public Usuario() {}

    // Constructor completo
    public Usuario(int id, String nombre, String mail, List<LineaMovil> lineas, 
                   String fechaRegistro, String ultimaConexion, boolean activo) {
        this.id = id;
        this.nombre = nombre;
        this.mail = mail;
        this.lineas = lineas;
        this.fechaRegistro = fechaRegistro;
        this.ultimaConexion = ultimaConexion;
        this.activo = activo;
    }

    // Getters y Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getMail() { return mail; }
    public void setMail(String mail) { this.mail = mail; }

    public List<LineaMovil> getLineas() { return lineas; }
    public void setLineas(List<LineaMovil> lineas) { this.lineas = lineas; }

    public String getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(String fechaRegistro) { this.fechaRegistro = fechaRegistro; }

    public String getUltimaConexion() { return ultimaConexion; }
    public void setUltimaConexion(String ultimaConexion) { this.ultimaConexion = ultimaConexion; }

    public boolean isActivo() { return activo; }
    public void setActivo(boolean activo) { this.activo = activo; }
    
    /**
     * Obtiene solo el primer nombre del campo nombre completo
     * Maneja correctamente acentos y caracteres especiales
     * @return El primer nombre o el nombre completo si no hay espacios
     */
    public String getPrimerNombre() {
        if (nombre == null || nombre.trim().isEmpty()) {
            return "Usuario";
        }
        
        String nombreCompleto = nombre.trim();
        
        // Normalizar el texto para manejar mejor los acentos
        nombreCompleto = java.text.Normalizer.normalize(nombreCompleto, java.text.Normalizer.Form.NFC);
        
        int primerEspacio = nombreCompleto.indexOf(' ');
        
        if (primerEspacio > 0) {
            return nombreCompleto.substring(0, primerEspacio);
        }
        
        return nombreCompleto;
    }
    
    /**
     * Obtiene la línea prepago del usuario
     * @return La línea prepago o null si no existe
     */
    public LineaMovil getLineaPrepago() {
        if (lineas == null) return null;
        for (LineaMovil linea : lineas) {
            if ("prepago".equals(linea.getPlataforma()) && linea.isActiva()) {
                return linea;
            }
        }
        return null;
    }
    
    /**
     * Obtiene la línea postpago del usuario
     * @return La línea postpago o null si no existe
     */
    public LineaMovil getLineaPostpago() {
        if (lineas == null) return null;
        for (LineaMovil linea : lineas) {
            if ("postpago".equals(linea.getPlataforma()) && linea.isActiva()) {
                return linea;
            }
        }
        return null;
    }
    
    /**
     * Verifica si el usuario tiene línea prepago
     * @return true si tiene línea prepago activa
     */
    public boolean tienePrepago() {
        return getLineaPrepago() != null;
    }
    
    /**
     * Verifica si el usuario tiene línea postpago
     * @return true si tiene línea postpago activa
     */
    public boolean tienePostpago() {
        return getLineaPostpago() != null;
    }
    
    /**
     * Obtiene el número de líneas activas del usuario
     * @return Número de líneas activas
     */
    public int getNumeroLineasActivas() {
        if (lineas == null) return 0;
        int count = 0;
        for (LineaMovil linea : lineas) {
            if (linea.isActiva()) {
                count++;
            }
        }
        return count;
    }

    @Override
    public String toString() {
        return "Usuario{" +
                "id=" + id +
                ", nombre='" + nombre + '\'' +
                ", mail='" + mail + '\'' +
                ", lineas=" + (lineas != null ? lineas.size() : 0) +
                ", activo=" + activo +
                '}';
    }
}
