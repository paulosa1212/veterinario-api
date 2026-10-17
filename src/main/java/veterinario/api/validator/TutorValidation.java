package veterinario.api.validator;

import org.springframework.stereotype.Component;
import veterinario.api.exceptions.OperacaoNaoPermitidaException;
import veterinario.api.repository.PetRepository;

import java.util.UUID;

@Component
public class TutorValidation {

    private PetRepository petRepository;

    public TutorValidation(PetRepository petRepository) {
        this.petRepository = petRepository;
    }

    public void validarExcluir(UUID id) {
        if (petRepository.existsByTutorId(id)) {
            throw new OperacaoNaoPermitidaException("tutor possui pets cadastrados");
        }
    }
}
