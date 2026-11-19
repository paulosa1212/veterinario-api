package veterinario.api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import veterinario.api.entity.Veterinario;
import veterinario.api.exceptions.OperacaoNaoPermitidaException;
import veterinario.api.repository.VeterinarioRepository;

// descobre qual veterinario esta logado a partir do login da requisicao
@Component
@RequiredArgsConstructor
public class VeterinarioLogado {

    private final VeterinarioRepository repository;

    public Veterinario get() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return repository.findByUserLogin(login)
                .orElseThrow(() -> new OperacaoNaoPermitidaException("usuario sem perfil de veterinario"));
    }
}
