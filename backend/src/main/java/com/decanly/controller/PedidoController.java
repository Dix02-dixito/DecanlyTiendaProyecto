package com.decanly.controller;

import com.decanly.entity.Pedido;
import com.decanly.service.PedidoService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import static org.springframework.http.HttpStatus.*;

@RestController @RequiredArgsConstructor
@RequestMapping("/api/pedidos")
public class PedidoController {
    private final PedidoService servicio;
    public record Cambio(@NotNull Pedido.Estado estado) {}

    @GetMapping
    public List<Pedido> listar() { return servicio.listar(); }

    @PostMapping @ResponseStatus(CREATED)
    public Pedido pagar(@Valid @RequestBody PedidoService.Carrito carrito) {
        return servicio.registrar(carrito);
    }

    @PutMapping("/{id}") @ResponseStatus(NO_CONTENT)
    public void editar(@PathVariable Long id, @Valid @RequestBody Cambio cambio) {
        servicio.actualizar(id, cambio.estado());
    }

    @DeleteMapping("/{id}") @ResponseStatus(NO_CONTENT)
    public void eliminar(@PathVariable Long id) { servicio.eliminar(id); }
}
