package veterinario.api.validator;

import org.springframework.stereotype.Component;
import veterinario.api.controller.mappers.PetMapper;
import veterinario.api.entity.Pet;
import veterinario.api.exceptions.OperacaoNaoPermitidaException;
import veterinario.api.repository.PetRepository;
import veterinario.api.repository.ProntuarioRepository;

import java.util.Optional;
import java.util.UUID;

@Component
public class PetValidation {


    private ProntuarioRepository prontuarioRepository;

    public PetValidation(ProntuarioRepository prontuarioRepository) {
        this.prontuarioRepository = prontuarioRepository;
    }

    public void validarExcluir(UUID id){
        if (prontuarioRepository.existsByPetId(id)){
            throw new OperacaoNaoPermitidaException("nao é permitido excluir pets com prontuarios");

        }
    }
}
