package veterinario.api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import veterinario.api.controller.mappers.VeterinarioMapper;
import veterinario.api.entity.Veterinario;
import veterinario.api.exceptions.RegistroNaoEncontradoException;
import veterinario.api.repository.VeterinarioRepository;
import veterinario.api.validator.VeterinarioValidation;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class VeterinarioService {

    private final VeterinarioRepository repository;
    private final VeterinarioValidation validation;
    private final VeterinarioLogado veterinarioLogado;


    public Veterinario salvar(Veterinario veterinario) {
        validation.validarSalvar(veterinario);

        return repository.save(veterinario);
    }

    public void deleteById(UUID id) {
        var possivelId = repository.existsById(id);
        if (possivelId == false) {
            throw new RegistroNaoEncontradoException("ID NAO ENCONTRADO");
        }
        validation.validarExcluir(id);
        repository.deleteById(id);
    }

    public List<Veterinario> findAll() {
        return repository.findAll();
    }

    public Page<Veterinario> consutaPaginada(String nome, Pageable pg) {
        return repository.findByNomeContainingIgnoreCase(nome, pg);
    }

    public Veterinario atualizarPorId(UUID id, Veterinario veterinario) {
        Veterinario vet = repository.findById(id)
                .orElseThrow(() -> new RegistroNaoEncontradoException("ID nao encontrado"));

        validation.validarAtualizar(id, veterinario);


        vet.setNome(veterinario.getNome());
        vet.setCrmvt(veterinario.getCrmvt());
        vet.setCpf(veterinario.getCpf());
        vet.setDataNascimento(veterinario.getDataNascimento());
        vet.setEspecializacao(veterinario.getEspecializacao());

        return repository.save(vet);
    }

    public Veterinario findById(UUID id) {
        Optional<Veterinario> veterinario = repository.findById(id);
        if (veterinario.isEmpty()) {
            throw new RegistroNaoEncontradoException("ID nao encontrado");
        }
        Veterinario vet = veterinario.get();
        return vet;
    }

    public Veterinario meuPerfil() {
        return veterinarioLogado.get();
    }

    public Veterinario atualizarMeuPerfil(Veterinario veterinario) {
        return atualizarPorId(veterinarioLogado.get().getId(), veterinario);
    }
}
