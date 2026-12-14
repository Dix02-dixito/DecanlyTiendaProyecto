package com.decanly;

import java.util.*;
import java.math.BigDecimal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Transactional
public class CatalogoController {
    private final Productos productos;
    private final Categorias categorias;
    private final Etiquetas etiquetas;

    public record Datos(@NotBlank @Size(max=80) String nombre,
        @NotNull @DecimalMin("0.01") @Digits(integer=8,fraction=2) BigDecimal precio,
        @NotNull @Min(0) Integer stock, @NotNull Long categoriaId,
        @NotNull Set<@NotNull Long> etiquetaIds,
        @Size(max=80) String marca,
        @NotBlank @Size(max=255) String descripcion,
        @NotBlank @Size(max=255) @Pattern(regexp="(https://.+|/[a-zA-Z0-9_.-]+)") String imagen) {}

    @GetMapping("/productos")
    public List<Producto> listar() { return productos.catalogo(); }

    @GetMapping("/categorias")
    public List<Categoria> categorias() { return categorias.findAll(); }

    @GetMapping("/etiquetas")
    public List<Etiqueta> etiquetas() { return etiquetas.findAll(); }

    @PostMapping("/productos") @ResponseStatus(HttpStatus.CREATED)
    public Producto crear(@Valid @RequestBody Datos datos) {
        Producto producto = new Producto();
        producto.setFicha(new Ficha());
        return guardar(producto, datos);
    }

    @PutMapping("/productos/{id}")
    public Producto editar(@PathVariable Long id, @Valid @RequestBody Datos datos) {
        return guardar(buscar(id), datos);
    }

    @DeleteMapping("/productos/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) { productos.delete(buscar(id)); }

    private Producto buscar(Long id) {
        return productos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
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
