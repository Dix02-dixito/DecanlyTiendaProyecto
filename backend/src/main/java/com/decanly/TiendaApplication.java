package com.decanly;

import com.decanly.service.*;
import com.decanly.entity.*;
import com.decanly.repository.*;
import java.math.BigDecimal;
import java.util.*;
import java.nio.charset.StandardCharsets;
import org.springframework.core.io.ClassPathResource;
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

    private final ProductoRepository productos;
    private final UsuarioRepository usuarios;
    private final PackRepository packs;
    private final PackService packService;
    private final CategoriaRepository categorias;
    private final EtiquetaRepository etiquetas;
    private final CatalogoService catalogo;
    private final BCryptPasswordEncoder encoder;
    @Value("${ADMIN_PASSWORD:}") private String clave;

    @Override @Transactional
    public void run(String... args) throws java.io.IOException {
        if (usuarios.count() == 0) {
            if (clave.length() < 10) throw new IllegalStateException("Define ADMIN_PASSWORD de al menos 10 caracteres");
            Usuario admin = new Usuario();
            admin.setNombre("admin");
            admin.setClave(encoder.encode(clave));
            usuarios.save(admin);
        }
        cargarPerfumes();
        if (packs.count() == 0) {
            Map<String, Long> ids = new HashMap<>();
            for (Producto p : productos.catalogo()) ids.putIfAbsent(p.getNombre(), p.getId());
            for (PackInicial inicial : PackInicial.TODOS) {
                if (ids.keySet().containsAll(inicial.perfumes())) {
                    packService.crear(new PackService.Datos(inicial.nombre(), inicial.ocasion(),
                        inicial.perfumes().stream().map(ids::get).toList()));
                }
            }
        }
    }

    private void cargarPerfumes() throws java.io.IOException {
        // También admite la primera versión de la tienda con sus cuatro ejemplos.
        if (categorias.count() != 0) {
            var anteriores = productos.catalogo().stream().map(Producto::getNombre).toList();
            if (anteriores.size() != 4 || !anteriores.containsAll(
                    List.of("Ámbar Dorado", "Brisa Marina", "Rosa Alba", "Cedro Noir"))
                    || categorias.count() != 3) return;
        }
        Map<String, Long> familias = new HashMap<>();
        for (String nombre : List.of("Frescos", "Florales", "Amaderados", "Dulces"))
            familias.put(nombre, categoria(nombre));
        Long nuevo = etiqueta("Nuevo"), favorito = etiqueta("Favorito");
        var archivo = new ClassPathResource("perfumes.csv");
        int fila = 0;
        for (String linea : archivo.getContentAsString(StandardCharsets.UTF_8).lines().toList()) {
            // Nombre, marca, familia, imagen y precio de demostración
            String[] campos = linea.split(";");
            Set<Long> seleccion = new HashSet<>();
            if (++fila % 4 == 0) seleccion.add(nuevo);
            if (fila % 5 == 0) seleccion.add(favorito);
            ejemplo(campos[0], familias.get(campos[2]), campos[1], campos[4], campos[3], seleccion);
        }
    }

    private Long categoria(String nombre) {
        for (Categoria actual : categorias.findAll())
            if (actual.getNombre().equals(nombre)) return actual.getId();
        Categoria c = new Categoria();
        c.setNombre(nombre);
        return categorias.save(c).getId();
    }

    private Long etiqueta(String nombre) {
        for (Etiqueta actual : etiquetas.findAll())
            if (actual.getNombre().equals(nombre)) return actual.getId();
        Etiqueta e = new Etiqueta();
        e.setNombre(nombre);
        return etiquetas.save(e).getId();
    }

    private void ejemplo(String nombre, Long categoria, String marca, String precio, String imagen, Set<Long> ids) {
        catalogo.crear(new CatalogoService.Datos(nombre, new BigDecimal(precio), 12, categoria, ids, marca, "Decant de 5 ml de " + nombre + " de " + marca + ".", imagen));
    }
}