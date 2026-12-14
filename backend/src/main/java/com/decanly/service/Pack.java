package com.decanly.service;

import java.util.List;

// Cada pack reúne tres decants de 5 ml. El orden identifica cada componente.
public record Pack(String nombre, String ocasion, List<String> perfumes) {
    public static final List<Pack> TODOS = List.of(
        new Pack("Poder Absoluto", "Fiestas y citas",
            List.of("Stronger Intensely", "Erba Pura", "Born In Roma Intense")),
        new Pack("Firma Ejecutiva", "Reuniones y cenas",
            List.of("Le Male Le Parfum", "Creed Aventus", "Bleu De Chanel Edp")),
        new Pack("Lujo Nocturno", "Eventos y galas",
            List.of("Scandal Absolu", "Naxos Edp", "Valentino Coral Fantasy")),
        new Pack("Frescura Total", "Versátil y diario",
            List.of("Y Eau De Parfum", "Aqua Di Gio Profondo", "Sauvage Edp"))
    );
}
