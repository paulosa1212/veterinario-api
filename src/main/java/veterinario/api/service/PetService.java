package veterinario.api.service;

import jakarta.persistence.Id;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Example;
import org.springframework.data.domain.ExampleMatcher;
import org.springframework.stereotype.Service;
import veterinario.api.entity.Pet;
import veterinario.api.entity.Tutor;
import veterinario.api.exceptions.RegistroNaoEncontradoException;
import veterinario.api.repository.PetRepository;
import veterinario.api.repository.TutorRepository;
import veterinario.api.validator.PetValidation;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PetService {

    private final PetRepository repository;
    private final TutorRepository tutorRepository;
    private final PetValidation validation;


    public Pet salvar(Pet pet) {
        return repository.save(pet);
    }

    public void deletar(UUID id) {
        var possivelId = repository.existsById(id);
        if (possivelId == false) {
            throw new RegistroNaoEncontradoException("ID NAO ENCONTRADO");
        }
        validation.validarExcluir(id);
        repository.deleteById(id);
    }

    public List<Pet> listarTodos() {
        return repository.findAll();
    }

    public Pet atualizar(UUID id, Pet pet) {
        final var byId = repository.findById(id);
        if (byId.isEmpty()) {
            throw new RegistroNaoEncontradoException("ID nao encontrado");
        }
        Pet pet1 = byId.get();
        pet1.setNome(pet.getNome());
        pet1.setCorPelagem(pet.getCorPelagem());
        pet1.setPeso(pet.getPeso());
        pet1.setEspecie(pet.getEspecie());
        pet1.setRaca(pet.getRaca());
        pet1.setSexo(pet.getSexo());
        pet1.setDataNascimento(pet.getDataNascimento());
        pet1.setCastrado(pet.getCastrado());
        pet1.setTutor(pet.getTutor());
        return repository.save(pet1);

    }


    public List<Pet> listarPorTutor(UUID id) {
        if (!tutorRepository.existsById(id)) {
            throw new RegistroNaoEncontradoException("ID nao encontrado");
        }
        return repository.findByTutorId(id);
    }

    public Pet findById(UUID id) {
        Optional<Pet> petOptional = repository.findById(id);
        if (petOptional.isEmpty()) {
            throw new RegistroNaoEncontradoException("pet nao encontrado pelo id");
        }
        Pet pet = petOptional.get();
        return pet;

    }

    public List<Pet> pesquisaExample(String raca, String nome) {
        var pet = new Pet();
        pet.setRaca(raca);
        pet.setNome(nome);
        ExampleMatcher matcher = ExampleMatcher
                .matching()
                .withIgnoreNullValues()
                .withIgnoreCase()
                .withStringMatcher(ExampleMatcher.StringMatcher.CONTAINING);
        Example<Pet> exampleMatchers = Example.of(pet, matcher);
        return repository.findAll(exampleMatchers);


    }

}
