package com.decanly;

import jakarta.persistence.*;
import lombok.*;




@Entity @Getter @Setter
public class Ficha {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(length=80) private String marca;
    private String descripcion;
    private String imagen;
}
