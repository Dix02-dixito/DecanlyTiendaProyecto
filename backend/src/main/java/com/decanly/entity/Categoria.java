package com.decanly.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.*;

@Entity @Getter @Setter
public class Categoria {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false, unique=true) private String nombre;
    @JsonIgnore
    @OneToMany(mappedBy="categoria")
    private List<Producto> productos = new ArrayList<>();
}
