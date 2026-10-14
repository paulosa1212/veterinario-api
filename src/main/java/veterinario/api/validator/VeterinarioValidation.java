package veterinario.api.validator;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import veterinario.api.entity.Veterinario;
import veterinario.api.exceptions.RegistroDuplicadoException;
import veterinario.api.repository.VeterinarioRepository;

import java.util.Optional;
import java.util.UUID;

@Component

public class VeterinarioValidation {

    private VeterinarioRepository repository;

    public VeterinarioValidation(VeterinarioRepository repository) {
        this.repository = repository;
    }


    public void validarSalvar(Veterinario vet) {
        Optional<Veterinario> possivelVet = repository.findByCpf(vet.getCpf());

        if (possivelVet.isPresent()) {
            throw new RegistroDuplicadoException("ERRO. CONFLITO DE REGISTRO");
        }
    }

    public void validarAtualizar(UUID id, Veterinario vet) {
        Optional<Veterinario> possivelVet = repository.findByCpf(vet.getCpf());

        if (possivelVet.isPresent() && !possivelVet.get().getId().equals(id)) {
            throw new RegistroDuplicadoException("ERRO. CONFLITO DE REGISTRO");
        }
    }
}
