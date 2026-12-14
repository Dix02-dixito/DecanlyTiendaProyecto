package com.decanly;

import com.decanly.entity.*;
import com.decanly.repository.*;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.*;
import org.springframework.http.HttpMethod;
import org.springframework.web.bind.annotation.*;

@Configuration
class Seguridad {
    @Bean BCryptPasswordEncoder encoder() { return new BCryptPasswordEncoder(); }

    @Bean UserDetailsService autenticacion(UsuarioRepository usuarios) {
        return nombre -> usuarios.findByNombre(nombre)
            .map(u -> User.withUsername(u.getNombre()).password(u.getClave()).roles("ADMIN").build())
            .orElseThrow(() -> new UsernameNotFoundException("Usuario desconocido"));
    }

    @Bean SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        return http
            .csrf(c -> c.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                        .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler()))
            .authorizeHttpRequests(a -> a
                .dispatcherTypeMatchers(jakarta.servlet.DispatcherType.ERROR).permitAll()
                .requestMatchers(HttpMethod.POST, "/api/pedidos").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/csrf", "/api/productos", "/api/productos/*", "/api/categorias",
                    "/api/packs", "/api/etiquetas", "/api/promociones", "/actuator/health").permitAll()
                .anyRequest().hasRole("ADMIN"))
            .exceptionHandling(e -> e.authenticationEntryPoint((q,r,x) -> r.setStatus(401)))
            .formLogin(f -> f.loginProcessingUrl("/api/login")
                .successHandler((q,r,a) -> r.setStatus(204))
                .failureHandler((q,r,x) -> r.setStatus(401)).permitAll())
            .logout(l -> l.logoutUrl("/api/logout").logoutSuccessHandler((q,r,a) -> r.setStatus(204)))
            .build();
    }
}

@RestController
class SesionController {
    @GetMapping("/api/csrf")
    void csrf(CsrfToken token) { token.getToken(); }

    @GetMapping("/api/sesion")
    String sesion(java.security.Principal usuario) { return usuario.getName(); }
}