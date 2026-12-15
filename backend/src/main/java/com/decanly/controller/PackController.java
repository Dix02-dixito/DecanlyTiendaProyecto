package com.decanly.controller;

import com.decanly.service.PackService;
import com.decanly.service.PackService.*;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import static org.springframework.http.HttpStatus.*;

@RestController @RequestMapping("/api/packs") @RequiredArgsConstructor
public class PackController {
    private final PackService servicio;

    @GetMapping public List<Vista> listar() { return servicio.listar(); }

    @PostMapping @ResponseStatus(CREATED)
    public Vista crear(@Valid @RequestBody Datos datos) { return servicio.crear(datos); }

    @PutMapping("/{id}")
    public Vista editar(@PathVariable Long id, @Valid @RequestBody Datos datos) {
        return servicio.editar(id, datos);
    }

    @DeleteMapping("/{id}") @ResponseStatus(NO_CONTENT)
    public void eliminar(@PathVariable Long id) { servicio.eliminar(id); }
}
