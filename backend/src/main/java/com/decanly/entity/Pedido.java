package com.decanly.entity;

import jakarta.persistence.*;
import java.util.*;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.*;

@Entity @Getter @Setter
public class Pedido {
    public enum Estado { REGISTRADO, ENVIADO, ENTREGADO }

    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(length=100) private String cliente;
    @Column(length=20) private String telefono;
    @Column(length=240) private String direccion;
    private Instant fecha = Instant.now();
    @Enumerated(EnumType.STRING)
    private Estado estado = Estado.REGISTRADO;
    @Column(precision=20,scale=2)
    private BigDecimal total = BigDecimal.ZERO;

    @OneToMany(mappedBy="pedido", fetch=FetchType.LAZY, cascade=CascadeType.ALL)
    private List<DetallePedido> detalles = new ArrayList<>();

    public void agregar(Producto producto, int cantidad, BigDecimal precio, String pack) {
        DetallePedido detalle = new DetallePedido(producto, cantidad, precio, pack);
        detalle.setPedido(this);
        detalles.add(detalle);
        total = total.add(detalle.getSubtotal());
    }
}
