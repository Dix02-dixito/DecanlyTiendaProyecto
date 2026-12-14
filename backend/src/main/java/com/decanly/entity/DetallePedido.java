package com.decanly.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import lombok.*;

@Entity @Getter @Setter @NoArgsConstructor
public class DetallePedido {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @JsonIgnore @ManyToOne(fetch=FetchType.LAZY, optional=false)
    private Pedido pedido;

    // La venta conserva sus datos aunque después se edite o elimine el perfume.
    private Long productoId;
    private String nombre;
    @Column(length=80) private String pack;
    private int cantidad;
    @Column(precision=10, scale=2)
    private BigDecimal precio;

    public DetallePedido(Producto producto, int cantidad, BigDecimal precio, String pack) {
        this.productoId = producto.getId();
        this.nombre = producto.getNombre();
        this.cantidad = cantidad;
        this.precio = precio;
        this.pack = pack;
    }

    public BigDecimal getSubtotal() {
        return precio.multiply(BigDecimal.valueOf(cantidad));
    }
}
