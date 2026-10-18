package veterinario.api.service;

import jakarta.persistence.Id;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import veterinario.api.entity.Pet;
import veterinario.api.entity.Tutor;
import veterinario.api.repository.PetRepository;
import veterinario.api.repository.TutorRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PetService {

    private final PetRepository repository;
    private final TutorRepository tutorRepository;


    public Pet salvar(Pet pet) {
        return repository.save(pet);
    }

    public void deletar(UUID id) {
        repository.deleteById(id);
    }

    public List<Pet> listarTodos() {
        return repository.findAll();
    }

    public Pet atualizar(UUID id, Pet pet) {
        final var byId = repository.findById(id);
        if (byId.isEmpty()) {
            throw new RuntimeException("pet nao encontrado");
        }
        Pet pet1 = byId.get();
        return repository.save(pet);

    }


    public List<Pet> listarPorTutor(UUID id) {
        if (!tutorRepository.existsById(id)) {
            throw new RuntimeException("nao encontrado");
        }
        return repository.findByTutorId(id);
    }



}
