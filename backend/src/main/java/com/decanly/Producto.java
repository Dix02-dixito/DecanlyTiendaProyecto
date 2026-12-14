package com.decanly;

import jakarta.persistence.*;
import lombok.*;

import java.util.*;
import java.math.BigDecimal;

@Entity @Getter @Setter
public class Producto {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    private String nombre;
    @Column(precision=10, scale=2) private BigDecimal precio;
    private Integer stock;
    @ManyToOne(optional=false) private Categoria categoria;
    @OneToOne(cascade=CascadeType.ALL, orphanRemoval=true, optional=false)
    private Ficha ficha;
    @ManyToMany
    @JoinTable(name="producto_etiqueta", joinColumns=@JoinColumn(name="producto_id"),
        inverseJoinColumns=@JoinColumn(name="etiqueta_id"))
    private Set<Etiqueta> etiquetas = new LinkedHashSet<>();
}
