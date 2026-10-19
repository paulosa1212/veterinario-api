package veterinario.api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import veterinario.api.entity.Tutor;
import veterinario.api.exceptions.RegistroNaoEncontradoException;
import veterinario.api.repository.TutorRepository;
import veterinario.api.validator.TutorValidation;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TutorService {

    private final TutorRepository repository;
    private final EnderecoService enderecoService;
    private final TutorValidation validation;


    public Tutor salvar(Tutor tutor) {
        return repository.save(tutor);
    }

    public void deleteById(UUID id) {
        var possivelId=repository.existsById(id);
        if (possivelId==false){
            throw new RegistroNaoEncontradoException("ID NAO ENCONTRADO");
        }
        validation.validarExcluir(id);
        repository.deleteById(id);
    }

    public List<Tutor> findAll() {
        return repository.findAll();
    }

    public Page<Tutor> consultaPaginada(String nome, Pageable pg) {
        return repository.findByNomeContainingIgnoreCase(nome, pg);
    }

    public Tutor atualizarPorId(UUID id, Tutor tutor) {
        Tutor tutorExistente = repository.findById(id)
                .orElseThrow(() -> new RegistroNaoEncontradoException("ID nao encontrado"));

        tutorExistente.setNome(tutor.getNome());
        tutorExistente.setTelefone(tutor.getTelefone());

        // atualiza o endereco que ja existe em vez de criar outro (evita endereco orfao no banco)
        if (tutorExistente.getEndereco() == null) {
            tutorExistente.setEndereco(tutor.getEndereco());
        } else {
            enderecoService.atualizar(tutorExistente.getEndereco().getId(), tutor.getEndereco());
        }

        return repository.save(tutorExistente);
    }

    public Tutor findById(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new RegistroNaoEncontradoException("ID nao encontrado"));
    }

    public List<Tutor>buscaPorDataCdastro(LocalDate date){
        return repository.findByDataCadastro(date);
    }


}
