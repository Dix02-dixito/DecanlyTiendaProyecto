package com.decanly.repository;

import com.decanly.entity.Pack;
import java.util.*;
import org.springframework.data.jpa.repository.*;

public interface PackRepository extends JpaRepository<Pack, Long> {
    @EntityGraph(attributePaths="productos")
    List<Pack> findByActivoTrueOrderByIdAsc();

    Optional<Pack> findByIdAndActivoTrue(Long id);
    boolean existsByNombreAndActivoTrueAndIdNot(String nombre, Long id);
    boolean existsByProductosId(Long productoId);
}
