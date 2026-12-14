package com.decanly.repository;

import com.decanly.entity.*;
import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    @Query("select distinct p from Pedido p left join fetch p.detalles order by p.id desc")
    List<Pedido> listarConDetalles();

    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Pedido p where p.id = :id")
    Optional<Pedido> bloquear(Long id);
}
