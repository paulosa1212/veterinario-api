package veterinario.api.validator;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import veterinario.api.entity.User;
import veterinario.api.exceptions.RegistroDuplicadoException;
import veterinario.api.repository.UserRepository;

import java.util.Optional;

@Component
@RequiredArgsConstructor
public class UserValidation {
    private final UserRepository repository;

    public void validar(User user) {
        if (repository.existsByLogin(user.getLogin())) {
            throw new RegistroDuplicadoException("ja existe um usuario com este logoin");
        }
    }


}

