package com.example.pruebaapp.data.model;

import com.google.gson.annotations.SerializedName;

public class LineaMovil {
    private int id;
    
    @SerializedName("usuario_id")
    private int usuarioId;
    
    @SerializedName("numero_movil")
    private String numeroMovil;
    
    private String plataforma; // "prepago" | "postpago"
    private boolean activa;
    
    @SerializedName("fecha_activacion")
    private String fechaActivacion;
    
    // Cupo asociado a esta línea
    private Cupo cupo;

    // Constructor vacío para Gson
    public LineaMovil() {}

    // Constructor completo
    public LineaMovil(int id, int usuarioId, String numeroMovil, String plataforma, 
                     boolean activa, String fechaActivacion, Cupo cupo) {
        this.id = id;
        this.usuarioId = usuarioId;
        this.numeroMovil = numeroMovil;
        this.plataforma = plataforma;
        this.activa = activa;
        this.fechaActivacion = fechaActivacion;
        this.cupo = cupo;
    }

    // Getters y Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getUsuarioId() { return usuarioId; }
    public void setUsuarioId(int usuarioId) { this.usuarioId = usuarioId; }

    public String getNumeroMovil() { return numeroMovil; }
    public void setNumeroMovil(String numeroMovil) { this.numeroMovil = numeroMovil; }

    public String getPlataforma() { return plataforma; }
    public void setPlataforma(String plataforma) { this.plataforma = plataforma; }

    public boolean isActiva() { return activa; }
    public void setActiva(boolean activa) { this.activa = activa; }

    public String getFechaActivacion() { return fechaActivacion; }
    public void setFechaActivacion(String fechaActivacion) { this.fechaActivacion = fechaActivacion; }

    public Cupo getCupo() { return cupo; }
    public void setCupo(Cupo cupo) { this.cupo = cupo; }

    /**
     * Obtiene la operadora basada en el número móvil
     * @return "Movistar" para números 0414/0424
     */
    public String getOperadora() {
        if (numeroMovil == null) return "Desconocida";
        
        if (numeroMovil.startsWith("0414") || numeroMovil.startsWith("0424")) {
            return "Movistar";
        }
        
        return "Desconocida";
    }

    /**
     * Verifica si es una línea prepago
     * @return true si es prepago
     */
    public boolean esPrepago() {
        return "prepago".equals(plataforma);
    }

    /**
     * Verifica si es una línea postpago
     * @return true si es postpago
     */
    public boolean esPostpago() {
        return "postpago".equals(plataforma);
    }

    /**
     * Obtiene el saldo formateado de la línea
     * @return Saldo formateado o "Sin cupo" si no hay cupo
     */
    public String getSaldoFormateado() {
        if (cupo == null) return "Sin cupo";
        return cupo.getSaldoFormateado() != null ? cupo.getSaldoFormateado() : "Bs. 0.00";
    }

    /**
     * Obtiene los datos formateados de la línea
     * @return Datos formateados o "Sin cupo" si no hay cupo
     */
    public String getDatosFormateados() {
        if (cupo == null) return "Sin cupo";
        return cupo.getDatosFormateados() != null ? cupo.getDatosFormateados() : "0 MB";
    }

    /**
     * Obtiene el estado del cupo
     * @return Estado del cupo o "Sin cupo" si no hay cupo
     */
    public String getEstadoCupo() {
        if (cupo == null) return "Sin cupo";
        return cupo.getEstado() != null ? cupo.getEstado() : "Sin estado";
    }

    @Override
    public String toString() {
        return "LineaMovil{" +
                "id=" + id +
                ", numeroMovil='" + numeroMovil + '\'' +
                ", plataforma='" + plataforma + '\'' +
                ", activa=" + activa +
                ", operadora='" + getOperadora() + '\'' +
                '}';
    }
}
