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
    private final VeterinarioLogado veterinarioLogado;


    public Tutor salvar(Tutor tutor) {
        tutor.setVeterinario(veterinarioLogado.get());
        return repository.save(tutor);
    }

    public void deleteById(UUID id) {
        Tutor tutor = findById(id);
        validation.validarExcluir(id);
        repository.delete(tutor);
    }

    public List<Tutor> findAll() {
        return repository.findByVeterinarioId(veterinarioLogado.get().getId());
    }

    public Page<Tutor> consultaPaginada(String nome, Pageable pg) {
        return repository.findByVeterinarioIdAndNomeContainingIgnoreCase(veterinarioLogado.get().getId(), nome, pg);
    }

    public Tutor atualizarPorId(UUID id, Tutor tutor) {
        Tutor tutorExistente = findById(id);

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

    // so encontra tutores do veterinario logado; de outro veterinario responde como nao encontrado
    public Tutor findById(UUID id) {
        return repository.findByIdAndVeterinarioId(id, veterinarioLogado.get().getId())
                .orElseThrow(() -> new RegistroNaoEncontradoException("ID nao encontrado"));
    }

    public List<Tutor>buscaPorDataCdastro(LocalDate date){
        return repository.findByVeterinarioIdAndDataCadastro(veterinarioLogado.get().getId(), date);
    }


}
