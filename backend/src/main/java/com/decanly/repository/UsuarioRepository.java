package com.decanly.repository;

import com.decanly.entity.*;
import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByNombre(String nombre);
}
