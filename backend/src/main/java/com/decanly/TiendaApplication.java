package com.decanly;

import java.math.BigDecimal;
import java.util.Set;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@SpringBootApplication
@RequiredArgsConstructor
public class TiendaApplication implements CommandLineRunner {
    public static void main(String[] args) {
        SpringApplication.run(TiendaApplication.class, args);
    }

    private final Usuarios usuarios;
    private final Categorias categorias;
    private final Etiquetas etiquetas;
    private final CatalogoController catalogo;
    private final BCryptPasswordEncoder encoder;
    @Value("${ADMIN_PASSWORD:}") private String clave;

    @Override @Transactional
    public void run(String... args) {
        if (usuarios.count() == 0) {
            if (clave.length() < 10) throw new IllegalStateException("Define ADMIN_PASSWORD de al menos 10 caracteres");
            Usuario admin = new Usuario();
            admin.setNombre("admin");
            admin.setClave(encoder.encode(clave));
            usuarios.save(admin);
        }
        if (categorias.count() != 0) return;
        Long fresco = categoria("Frescos"), floral = categoria("Florales"), madera = categoria("Amaderados");
        Long nuevo = etiqueta("Nuevo"), favorito = etiqueta("Favorito");
        ejemplo("Cedro Noir", madera, "Notas de cedro, cuero y vetiver.", "39.90", "/cedro.svg", Set.of(favorito));
        ejemplo("Rosa Alba", floral, "Rosa blanca, peonía y almizcle.", "32.00", "/rosa.svg", Set.of(nuevo));
        ejemplo("Brisa Marina", fresco, "Sal marina, limón y bergamota.", "28.90", "/brisa.svg", Set.of(favorito));
        ejemplo("Ámbar Dorado", madera, "Ámbar, vainilla y madera de sándalo.", "36.50", "/ambar.svg", Set.of(nuevo,favorito));
    }

    private Long categoria(String nombre) {
        Categoria c = new Categoria();
        c.setNombre(nombre);
        return categorias.save(c).getId();
    }

    private Long etiqueta(String nombre) {
        Etiqueta e = new Etiqueta();
        e.setNombre(nombre);
        return etiquetas.save(e).getId();
    }

    private void ejemplo(String nombre, Long categoria, String descripcion, String precio, String imagen, Set<Long> ids) {
        catalogo.crear(new CatalogoController.Datos(nombre, new BigDecimal(precio), 12, categoria, ids, descripcion, imagen));
    }
}
