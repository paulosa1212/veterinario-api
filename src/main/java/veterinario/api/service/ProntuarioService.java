package veterinario.api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import veterinario.api.entity.Prontuario;
import veterinario.api.exceptions.RegistroDuplicadoException;
import veterinario.api.exceptions.RegistroNaoEncontradoException;
import veterinario.api.repository.PetRepository;
import veterinario.api.repository.ProntuarioRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProntuarioService {
    private final ProntuarioRepository repository;
    private final PetRepository petRepository;

    public Prontuario salvar(Prontuario prontuario) {
        return repository.save(prontuario);
    }

    public List<Prontuario> listarPorPet(UUID petId) {
        if (!petRepository.existsById(petId)) {
            throw new RegistroNaoEncontradoException("pet nao encontrado");
        }
        return repository.findByPetId(petId);
    }

    public Prontuario findById(UUID uuid) {
        Optional<Prontuario> prontuarioOptional = repository.findById(uuid);

        if (prontuarioOptional.isEmpty()) {
            throw new RegistroNaoEncontradoException("id nao encontrado");
        }
        Prontuario prontuario = prontuarioOptional.get();

        return prontuario;
    }

    public void delete(UUID id) {
        Optional<Prontuario> prontuarioOptional = repository.findById(id);
        if (prontuarioOptional.isEmpty()) {
            throw new RegistroNaoEncontradoException("rontuario nao encontrado");
        }
        Prontuario prontuario = prontuarioOptional.get();
        repository.deleteById(prontuario.getId());

    }

    public Page<Prontuario> findByVeterinario(UUID uuid, Pageable pg) {
        return repository.findByVeterinarioId(uuid, pg);
    }


}
