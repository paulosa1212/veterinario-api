package veterinario.api.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import veterinario.api.service.UserService;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(securedEnabled = true)

public class SecurityConfiguration {
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        return http

                .csrf(AbstractHttpConfigurer::disable)
                // 401 sem o header WWW-Authenticate: evita a janela de login nativa do navegador no front-end
                .httpBasic(basic -> basic.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                // o login e feito pela tela do front-end (Basic em cada requisicao), sem sessao no servidor
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(authorize -> {
                    // arquivos do front-end (src/main/resources/static)
                    authorize.requestMatchers("/", "/index.html", "/favicon.svg", "/css/**", "/js/**").permitAll();
                    // cadastro publico: qualquer veterinario cria a propria conta
                    authorize.requestMatchers(HttpMethod.POST, "/users").permitAll();
                    authorize.requestMatchers("/error").permitAll();
                    // "/me" precisa vir antes de "/veterinarios/**", senao so o ADMIN acessaria
                    authorize.requestMatchers("/veterinarios/me").hasRole("VETERINARIO");
                    authorize.requestMatchers("/veterinarios/**").hasRole("ADMIN");
                    // tutores, pets e prontuarios: cada veterinario so ve os proprios (filtrado nos services)
                    authorize.anyRequest().hasRole("VETERINARIO");

                })
                .build();
    }

    @Bean
    public UserDetailsService userDetailsService(UserService userService) {
        return new CustomUserDetalsService(userService);
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

}
