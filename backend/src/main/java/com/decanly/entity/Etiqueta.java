package com.decanly.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity @Getter @Setter
public class Etiqueta {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false, unique=true) private String nombre;
}
