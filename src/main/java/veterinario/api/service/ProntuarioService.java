package veterinario.api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import veterinario.api.entity.Prontuario;
import veterinario.api.exceptions.RegistroNaoEncontradoException;
import veterinario.api.repository.ProntuarioRepository;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProntuarioService {
    private final ProntuarioRepository repository;
    private final PetService petService;
    private final VeterinarioLogado veterinarioLogado;

    // o veterinario do prontuario e sempre quem esta logado, nunca o que vem na requisicao
    public Prontuario salvar(Prontuario prontuario) {
        prontuario.setVeterinario(veterinarioLogado.get());
        return repository.save(prontuario);
    }

    public List<Prontuario> listarPorPet(UUID petId) {
        petService.findById(petId);
        return repository.findByPetId(petId);
    }

    public Prontuario findById(UUID uuid) {
        return repository.findByIdAndVeterinarioId(uuid, veterinarioLogado.get().getId())
                .orElseThrow(() -> new RegistroNaoEncontradoException("prontuario nao encontrado"));
    }

    public void delete(UUID id) {
        Prontuario prontuario = findById(id);
        repository.delete(prontuario);
    }

    public Page<Prontuario> listarDoVeterinarioLogado(Pageable pg) {
        return repository.findByVeterinarioId(veterinarioLogado.get().getId(), pg);
    }


}
