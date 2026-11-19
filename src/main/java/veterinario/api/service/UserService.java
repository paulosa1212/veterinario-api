package veterinario.api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import veterinario.api.entity.User;
import veterinario.api.entity.Veterinario;
import veterinario.api.enuns.Role;
import veterinario.api.repository.UserRepository;
import veterinario.api.validator.UserValidation;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository repository;
    private final PasswordEncoder encoder;
    private final UserValidation validation;
    private final VeterinarioService veterinarioService;


    // cria o login e o perfil do veterinario juntos: se um falhar (ex.: CPF repetido), nenhum dos dois e salvo
    @Transactional
    public Veterinario cadastrarVeterinario(User user, Veterinario veterinario) {
        validation.validar(user);
        user.setRole(Role.VETERINARIO);
        user.setPassword(encoder.encode(user.getPassword()));
        repository.save(user);

        veterinario.setUser(user);
        return veterinarioService.salvar(veterinario);
    }


    public User findByLogin(String login) {
        return repository.findByLogin(login);
    }
}
