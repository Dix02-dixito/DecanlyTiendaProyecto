package com.decanly.entity;

import jakarta.persistence.*;
import java.util.*;
import lombok.*;

@Entity @Getter @Setter
public class Pack {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false, length=80) private String nombre;
    @Column(nullable=false, length=80) private String ocasion;
    @Column(nullable=false) private boolean activo = true;

    @ManyToMany
    @JoinTable(name="pack_producto", joinColumns=@JoinColumn(name="pack_id"),
        inverseJoinColumns=@JoinColumn(name="producto_id"))
    @OrderColumn(name="posicion")
    private List<Producto> productos = new ArrayList<>();

    public List<Long> productoIds() {
        return productos.stream().map(Producto::getId).toList();
    }
}
