package com.decanly.service;

import com.decanly.entity.*;
import com.decanly.repository.*;
import java.util.*;
import java.math.BigDecimal;
import jakarta.validation.constraints.*;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class CatalogoService {
    private final ProductoRepository productos;
    private final PackRepository packs;
    private final CategoriaRepository categorias;
    private final EtiquetaRepository etiquetas;

    public record Datos(@NotBlank @Size(max=80) String nombre,
        @NotNull @DecimalMin("0.01") @Digits(integer=8,fraction=2) BigDecimal precio,
        @NotNull @Min(0) Integer stock, @NotNull Long categoriaId,
        @NotNull Set<@NotNull Long> etiquetaIds,
        @Size(max=80) String marca,
        @NotBlank @Size(max=255) String descripcion,
        @NotBlank @Size(max=255) @Pattern(regexp="(https://.+|/[a-zA-Z0-9_.-]+)") String imagen) {}

    public List<Producto> listar() { return productos.catalogo(); }

    @Transactional(readOnly=true)
    public Producto obtener(Long id) {
        return productos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    public List<Categoria> categorias() { return categorias.findAll(); }

    public List<Etiqueta> etiquetas() { return etiquetas.findAll(); }

    public Producto crear(Datos datos) {
        Producto producto = new Producto();
        producto.setFicha(new Ficha());
        return guardar(producto, datos);
    }

    public Producto editar(Long id, Datos datos) {
        return guardar(buscar(id), datos);
    }

    public void eliminar(Long id) {
        Producto producto = buscar(id);
        if (packs.existsByProductosId(id)) throw new ResponseStatusException(HttpStatus.CONFLICT);
        productos.delete(producto);
    }

    private Producto buscar(Long id) {
        return productos.bloquear(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private Producto guardar(Producto p, Datos d) {
        p.setNombre(d.nombre().trim());
        p.setPrecio(d.precio());
        p.setStock(d.stock());
        p.getFicha().setMarca(d.marca());
        p.getFicha().setDescripcion(d.descripcion());
        p.getFicha().setImagen(d.imagen());
        p.setCategoria(categorias.findById(d.categoriaId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST)));
        var seleccion = etiquetas.findAllById(d.etiquetaIds());
        if (seleccion.size() != d.etiquetaIds().size())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        p.getEtiquetas().clear();
        p.getEtiquetas().addAll(seleccion);
        return productos.saveAndFlush(p);
    }
}
