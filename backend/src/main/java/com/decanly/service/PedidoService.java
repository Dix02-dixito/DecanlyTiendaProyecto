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
    private final PackRepository packs;

    public record Linea(@NotEmpty @Size(max=3) List<@NotNull @Positive Long> ids,
                        @Positive Long packId, @Size(max=80) String pack, @Positive int cantidad,
                        @NotNull @Positive BigDecimal precio) {}
    public record Carrito(@NotBlank @Size(max=100) String cliente,
                          @NotBlank @Pattern(regexp="[+]?[0-9]{7,15}") String telefono,
                          @NotBlank @Size(max=240) String direccion,
                          @NotEmpty @Size(max=100) List<@NotNull @Valid Linea> detalles) {}

    @Transactional(readOnly=true)
    public List<Pedido> listar() { return pedidos.listarConDetalles(); }

    public Pedido registrar(Carrito carrito) {
        Pedido pedido = new Pedido();
        pedido.setCliente(carrito.cliente().trim());
        pedido.setTelefono(carrito.telefono());
        pedido.setDireccion(carrito.direccion().trim());

        // Un perfume puede aparecer solo y también dentro de un pack.
        Map<Long, Producto> inventario = new HashMap<>();
        carrito.detalles().stream().flatMap(l -> l.ids().stream()).distinct().sorted()
            .forEach(id -> inventario.put(id, productos.bloquear(id)
                .orElseThrow(() -> new ResponseStatusException(CONFLICT))));

        for (Linea linea : carrito.detalles()) {
            List<Producto> seleccion = linea.ids().stream().map(inventario::get).toList();
            if (linea.packId() == null && linea.pack() == null) {
                if (seleccion.size() != 1) throw new ResponseStatusException(BAD_REQUEST);
                Producto p = seleccion.get(0);
                verificarPrecio(linea, p.getPrecioFinal());
                agregar(pedido, p, linea, p.getPrecioFinal());
            } else {
                agregarPack(pedido, linea, seleccion);
            }
        }
        return pedidos.saveAndFlush(pedido);
    }

    private void agregarPack(Pedido pedido, Linea linea, List<Producto> seleccion) {
        if (linea.packId() == null) throw new ResponseStatusException(BAD_REQUEST);
        Pack pack = packs.findByIdAndActivoTrue(linea.packId())
            .orElseThrow(() -> new ResponseStatusException(CONFLICT));
        if (!pack.getNombre().equals(linea.pack()) || !pack.productoIds().equals(linea.ids()))
            throw new ResponseStatusException(CONFLICT);

        // Redondear el total acumulado evita perder céntimos al repartir el descuento.
        BigDecimal base = BigDecimal.ZERO;
        BigDecimal anterior = BigDecimal.ZERO;
        for (Producto p : seleccion) {
            base = base.add(p.getPrecio());
            BigDecimal neto = base.multiply(new BigDecimal("0.90"))
                .setScale(2, java.math.RoundingMode.HALF_UP);
            agregar(pedido, p, linea, neto.subtract(anterior));
            anterior = neto;
        }
        verificarPrecio(linea, anterior);
    }

    private void verificarPrecio(Linea linea, BigDecimal precio) {
        if (precio.compareTo(linea.precio()) != 0) throw new ResponseStatusException(CONFLICT);
    }

    private void agregar(Pedido pedido, Producto p, Linea linea, BigDecimal precio) {
        if (p.getStock() < linea.cantidad()) throw new ResponseStatusException(CONFLICT);
        p.setStock(p.getStock() - linea.cantidad());
        pedido.agregar(p, linea.cantidad(), precio, linea.pack());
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
