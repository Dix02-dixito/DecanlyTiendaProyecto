package com.decanly.service;

import com.decanly.entity.*;
import com.decanly.repository.*;
import jakarta.validation.constraints.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@Service @RequiredArgsConstructor @Transactional
public class PackService {
    private final PackRepository packs;
    private final ProductoRepository productos;

    public record Datos(@NotBlank @Size(max=80) String nombre,
                        @NotBlank @Size(max=80) String ocasion,
                        @NotNull @Size(min=3,max=3) List<@NotNull @Positive Long> productoIds) {}

    public record Vista(Long id, String nombre, String ocasion, List<Long> productoIds, List<String> perfumes) {
        static Vista de(Pack p) {
            return new Vista(p.getId(), p.getNombre(), p.getOcasion(), p.productoIds(),
                p.getProductos().stream().map(Producto::getNombre).toList());
        }
    }

    @Transactional(readOnly=true)
    public List<Vista> listar() {
        return packs.findByActivoTrueOrderByIdAsc().stream().map(Vista::de).toList();
    }

    public Vista crear(Datos datos) { return guardar(new Pack(), datos); }
    public Vista editar(Long id, Datos datos) { return guardar(buscar(id), datos); }

    public void eliminar(Long id) {
        Pack pack = buscar(id);
        // Conservar la baja evita regenerar los ejemplos cuando se elimina el último pack.
        pack.setActivo(false);
        pack.getProductos().clear();
    }

    private Pack buscar(Long id) {
        return packs.findByIdAndActivoTrue(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
    }

    private Vista guardar(Pack pack, Datos datos) {
        String nombre = datos.nombre().trim();
        if (packs.existsByNombreAndActivoTrueAndIdNot(nombre, pack.getId() == null ? 0L : pack.getId()))
            throw new ResponseStatusException(CONFLICT);
        if (new HashSet<>(datos.productoIds()).size() != 3)
            throw new ResponseStatusException(BAD_REQUEST);
        Map<Long, Producto> seleccion = new HashMap<>();
        for (Producto p : productos.findAllById(datos.productoIds())) seleccion.put(p.getId(), p);
        if (seleccion.size() != 3) throw new ResponseStatusException(BAD_REQUEST);
        pack.setNombre(nombre);
        pack.setOcasion(datos.ocasion().trim());
        pack.getProductos().clear();
        for (Long id : datos.productoIds()) pack.getProductos().add(seleccion.get(id));
        return Vista.de(packs.saveAndFlush(pack));
    }
}
