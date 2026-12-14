package com.decanly.controller;

import com.decanly.entity.*;
import com.decanly.service.CatalogoService;
import com.decanly.service.Pack;
import com.decanly.service.CatalogoService.Datos;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CatalogoController {
    private final CatalogoService servicio;
    @GetMapping("/packs") public List<Pack> packs() { return Pack.TODOS; }
    @GetMapping("/productos") public List<Producto> listar() { return servicio.listar(); }
    @GetMapping("/productos/{id}") public Producto obtener(@PathVariable Long id) { return servicio.obtener(id); }
    @GetMapping("/categorias") public List<Categoria> categorias() { return servicio.categorias(); }
    @GetMapping("/etiquetas") public List<Etiqueta> etiquetas() { return servicio.etiquetas(); }

    @PostMapping("/productos") @ResponseStatus(HttpStatus.CREATED)
    public Producto crear(@Valid @RequestBody Datos datos) {
        return servicio.crear(datos);
    }

    @PutMapping("/productos/{id}")
    public Producto editar(@PathVariable Long id, @Valid @RequestBody Datos datos) {
        return servicio.editar(id, datos);
    }

    @DeleteMapping("/productos/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }

}
