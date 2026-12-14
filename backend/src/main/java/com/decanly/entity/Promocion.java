package com.decanly.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity @Getter @Setter
public class Promocion {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    private String nombre;
    private int porcentaje;
    @JsonIgnore @OneToOne(optional=false)
    private Producto producto;

    public Long getProductoId() { return producto.getId(); }
}
