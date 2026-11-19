package veterinario.api.config;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import veterinario.api.entity.User;
import veterinario.api.service.UserService;

@RequiredArgsConstructor
public class CustomUserDetalsService implements UserDetailsService {
    private final UserService service;


    @Override
    public UserDetails loadUserByUsername(String login) throws UsernameNotFoundException {
        User user = service.findByLogin(login);
        if (user == null) {
            throw new UsernameNotFoundException("USUARIO NAO ENCONTRADO");
        }

        // nome completo porque o "User" importado e a entidade do projeto
        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getLogin())
                .password(user.getPassword())
                .roles(user.getRole().name())
                .build();
    }
}
