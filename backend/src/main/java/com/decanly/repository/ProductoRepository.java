package com.decanly.repository;

import com.decanly.entity.*;
import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    @EntityGraph(attributePaths={"categoria","ficha","etiquetas","promocion"})
    @Query("select p from Producto p order by p.id desc")
    List<Producto> catalogo();

    @EntityGraph(attributePaths={"categoria","ficha","etiquetas","promocion"})
    Optional<Producto> findById(Long id);

    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Producto p where p.id = :id")
    Optional<Producto> bloquear(Long id);
}
