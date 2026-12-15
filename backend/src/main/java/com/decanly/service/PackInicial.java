package com.decanly.service;

import java.util.List;

// Cada pack reúne tres decants de 5 ml. El orden identifica cada componente.
public record PackInicial(String nombre, String ocasion, List<String> perfumes) {
    public static final List<PackInicial> TODOS = List.of(
        new PackInicial("Poder Absoluto", "Fiestas y citas",
            List.of("Stronger Intensely", "Erba Pura", "Born In Roma Intense")),
        new PackInicial("Firma Ejecutiva", "Reuniones y cenas",
            List.of("Le Male Le Parfum", "Creed Aventus", "Bleu De Chanel Edp")),
        new PackInicial("Lujo Nocturno", "Eventos y galas",
            List.of("Scandal Absolu", "Naxos Edp", "Valentino Coral Fantasy")),
        new PackInicial("Frescura Total", "Versátil y diario",
            List.of("Y Eau De Parfum", "Aqua Di Gio Profondo", "Sauvage Edp"))
    );
}
