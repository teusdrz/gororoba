package br.com.gororoba.server.web;

import br.com.gororoba.server.Views;
import br.com.gororoba.server.account.AccountService;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/** Tudo é proibido, menos o que está liberado aqui. Sem sessão e sem cookie, logo sem CSRF. */
@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain chain(HttpSecurity http, AccountService accounts) throws Exception {
        return http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .httpBasic(AbstractHttpConfigurer::disable)
            .formLogin(AbstractHttpConfigurer::disable)
            .logout(AbstractHttpConfigurer::disable)
            .headers(h -> h
                .contentSecurityPolicy(c -> c.policyDirectives("default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"))
                .referrerPolicy(Customizer.withDefaults())
                .httpStrictTransportSecurity(t -> t.includeSubDomains(true).maxAgeInSeconds(31536000)))
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.POST, "/api/auth/**", "/api/webhook/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/legal/**", "/ws/game", "/actuator/health/**", "/actuator/prometheus").permitAll()
                .requestMatchers("/api/**").authenticated()
                .anyRequest().denyAll())
            .exceptionHandling(e -> e.authenticationEntryPoint((req, res, x) -> {
                res.setStatus(401);
                res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                res.getOutputStream().write(Views.INSTANCE.message("Entre de novo.").getBytes(StandardCharsets.UTF_8));
            }))
            .addFilterBefore(new BearerFilter(accounts), UsernamePasswordAuthenticationFilter.class)
            .build();
    }

    /** Só o próprio app pode chamar a API a partir de uma página. */
    @Bean
    CorsConfigurationSource corsConfigurationSource(@Value("${gororoba.allowed-origins}") List<String> origins) {
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOrigins(origins);
        c.setAllowedMethods(List.of("GET", "POST", "DELETE"));
        c.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        c.setMaxAge(Duration.ofHours(1));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", c);
        return source;
    }

    /** Desliga o usuário padrão que o Spring criaria sozinho. */
    @Bean
    UserDetailsService noUsers() { return name -> { throw new UsernameNotFoundException("sem usuários locais"); }; }
}
