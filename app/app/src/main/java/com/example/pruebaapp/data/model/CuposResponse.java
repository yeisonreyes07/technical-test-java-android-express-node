package com.example.pruebaapp.data.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class CuposResponse {
    private Usuario usuario;
    private List<Cupo> cupos;
    private int total;
    private int activos;

    // Constructor vacío para Gson
    public CuposResponse() {}

    // Constructor completo
    public CuposResponse(Usuario usuario, List<Cupo> cupos, int total, int activos) {
        this.usuario = usuario;
        this.cupos = cupos;
        this.total = total;
        this.activos = activos;
    }

    // Getters y Setters
    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public List<Cupo> getCupos() { return cupos; }
    public void setCupos(List<Cupo> cupos) { this.cupos = cupos; }

    public int getTotal() { return total; }
    public void setTotal(int total) { this.total = total; }

    public int getActivos() { return activos; }
    public void setActivos(int activos) { this.activos = activos; }

    @Override
    public String toString() {
        return "CuposResponse{" +
                "usuario=" + usuario +
                ", cupos=" + cupos +
                ", total=" + total +
                ", activos=" + activos +
                '}';
    }
}