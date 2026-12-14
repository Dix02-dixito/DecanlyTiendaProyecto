package com.decanly;

import java.util.*;
import org.springframework.data.jpa.repository.*;

interface Productos extends JpaRepository<Producto, Long> {
    @EntityGraph(attributePaths={"categoria","ficha","etiquetas"})
    @Query("select p from Producto p order by p.id desc")
    List<Producto> catalogo();
}
interface Categorias extends JpaRepository<Categoria, Long> {}
interface Etiquetas extends JpaRepository<Etiqueta, Long> {}
interface Usuarios extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByNombre(String nombre);
}
