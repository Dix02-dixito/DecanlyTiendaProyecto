package com.decanly.service;

import com.decanly.entity.*;
import com.decanly.repository.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@Service @RequiredArgsConstructor @Transactional
public class PedidoService {
    private final PedidoRepository pedidos;
    private final ProductoRepository productos;

    public record Linea(@NotNull Long productoId, @Positive int cantidad,
                        @NotNull BigDecimal precio) {}
    public record Carrito(@NotEmpty @Size(max=100) List<@NotNull @Valid Linea> detalles) {}

    @Transactional(readOnly=true)
    public List<Pedido> listar() { return pedidos.listarConDetalles(); }

    public Pedido registrar(Carrito carrito) {
        Pedido pedido = new Pedido();
        Set<Long> vistos = new HashSet<>();
        // Bloquear siempre en el mismo orden evita vender dos veces la última unidad.
        var lineas = carrito.detalles().stream().sorted(Comparator.comparing(Linea::productoId)).toList();
        for (Linea linea : lineas) {
            if (!vistos.add(linea.productoId())) throw new ResponseStatusException(BAD_REQUEST);
            Producto p = productos.bloquear(linea.productoId())
                .orElseThrow(() -> new ResponseStatusException(CONFLICT));
            if (p.getStock() < linea.cantidad() || p.getPrecioFinal().compareTo(linea.precio()) != 0)
                throw new ResponseStatusException(CONFLICT);
            pedido.agregar(p, linea.cantidad());
            p.setStock(p.getStock() - linea.cantidad());
        }
        return pedidos.saveAndFlush(pedido);
    }

    public void actualizar(Long id, Pedido.Estado estado) {
        buscar(id).setEstado(estado);
    }

    public void eliminar(Long id) {
        Pedido pedido = buscar(id);
        if (pedido.getEstado() == Pedido.Estado.REGISTRADO) {
            for (DetallePedido d : pedido.getDetalles())
                productos.bloquear(d.getProductoId()).ifPresent(p -> p.setStock(p.getStock()+d.getCantidad()));
        }
        pedidos.delete(pedido);
    }

    private Pedido buscar(Long id) {
        return pedidos.bloquear(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
    }
}
