package veterinario.api.validator;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import veterinario.api.entity.Veterinario;
import veterinario.api.exceptions.OperacaoNaoPermitidaException;
import veterinario.api.exceptions.RegistroDuplicadoException;
import veterinario.api.exceptions.RegistroNaoEncontradoException;
import veterinario.api.repository.ProntuarioRepository;
import veterinario.api.repository.TutorRepository;
import veterinario.api.repository.VeterinarioRepository;

import java.util.Optional;
import java.util.UUID;

@Component

public class VeterinarioValidation {

    private VeterinarioRepository repository;
    private ProntuarioRepository prontuarioRepository;
    private TutorRepository tutorRepository;

    public VeterinarioValidation(VeterinarioRepository repository, ProntuarioRepository prontuarioRepository,
                                 TutorRepository tutorRepository) {
        this.repository = repository;
        this.prontuarioRepository = prontuarioRepository;
        this.tutorRepository = tutorRepository;
    }

    public void validarSalvar(Veterinario vet) {
        if (repository.findByCpf(vet.getCpf()).isPresent()) {
            throw new RegistroDuplicadoException("CPF ja cadastrado");
        }
        if (repository.findByCrmvt(vet.getCrmvt()).isPresent()) {
            throw new RegistroDuplicadoException("CRMV ja cadastrado");
        }
    }

    public void validarAtualizar(UUID id, Veterinario vet) {
        Optional<Veterinario> porCpf = repository.findByCpf(vet.getCpf());
        if (porCpf.isPresent() && !porCpf.get().getId().equals(id)) {
            throw new RegistroDuplicadoException("CPF ja cadastrado");
        }
        Optional<Veterinario> porCrmvt = repository.findByCrmvt(vet.getCrmvt());
        if (porCrmvt.isPresent() && !porCrmvt.get().getId().equals(id)) {
            throw new RegistroDuplicadoException("CRMV ja cadastrado");
        }
    }

    public void validarExcluir(UUID id){
        if (prontuarioRepository.existsByVeterinarioId(id)){
            throw new OperacaoNaoPermitidaException("NAO É POSSIVEL EXCLUIR VET COM PRONTUARIOS");
        }
        if (tutorRepository.existsByVeterinarioId(id)){
            throw new OperacaoNaoPermitidaException("NAO É POSSIVEL EXCLUIR VET COM TUTORES");
        }
    }
}
