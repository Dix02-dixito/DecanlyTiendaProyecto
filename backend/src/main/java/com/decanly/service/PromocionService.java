package com.decanly.service;

import com.decanly.entity.*;
import com.decanly.repository.*;
import jakarta.validation.constraints.*;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@Service @RequiredArgsConstructor @Transactional
public class PromocionService {
    private final PromocionRepository promociones;
    private final ProductoRepository productos;

    public record Datos(@NotBlank @Size(max=80) String nombre,
                        @Min(1) @Max(99) int porcentaje, @NotNull Long productoId) {}

    public List<Promocion> listar() { return promociones.findAll(); }

    public Promocion guardar(Long id, Datos datos) {
        Producto producto = productos.bloquear(datos.productoId())
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
        Promocion promo = id == null ? new Promocion() : buscar(id);
        if (producto.getPromocion() != null && !producto.getPromocion().getId().equals(id))
            throw new ResponseStatusException(CONFLICT);
        if (promo.getProducto() != null) promo.getProducto().setPromocion(null);
        producto.setPromocion(promo);
        promo.setProducto(producto);
        promo.setNombre(datos.nombre().trim());
        promo.setPorcentaje(datos.porcentaje());
        return promociones.saveAndFlush(promo);
    }

    public void eliminar(Long id) {
        Promocion promo = buscar(id);
        promo.getProducto().setPromocion(null);
        promociones.delete(promo);
    }

    private Promocion buscar(Long id) {
        return promociones.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
    }
}
