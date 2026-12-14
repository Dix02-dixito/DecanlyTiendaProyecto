package com.decanly.controller;

import com.decanly.entity.Promocion;
import com.decanly.service.PromocionService;
import com.decanly.service.PromocionService.Datos;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import static org.springframework.http.HttpStatus.*;

@RestController @RequiredArgsConstructor
@RequestMapping("/api/promociones")
public class PromocionController {
    private final PromocionService servicio;

    @GetMapping
    public List<Promocion> listar() { return servicio.listar(); }

    @PostMapping @ResponseStatus(CREATED)
    public Promocion crear(@Valid @RequestBody Datos datos) {
        return servicio.guardar(null, datos);
    }

    @PutMapping("/{id}")
    public Promocion editar(@PathVariable Long id, @Valid @RequestBody Datos datos) {
        return servicio.guardar(id, datos);
    }

    @DeleteMapping("/{id}") @ResponseStatus(NO_CONTENT)
    public void eliminar(@PathVariable Long id) { servicio.eliminar(id); }
}
