package veterinario.api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import veterinario.api.entity.Pet;
import veterinario.api.exceptions.RegistroNaoEncontradoException;
import veterinario.api.repository.PetRepository;
import veterinario.api.validator.PetValidation;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PetService {

    private final PetRepository repository;
    private final TutorService tutorService;
    private final PetValidation validation;
    private final VeterinarioLogado veterinarioLogado;


    // o tutor do pet ja vem verificado pelo PetMapper (so aceita tutor do veterinario logado)
    public Pet salvar(Pet pet) {
        return repository.save(pet);
    }

    public void deletar(UUID id) {
        Pet pet = findById(id);
        validation.validarExcluir(id);
        repository.delete(pet);
    }

    public List<Pet> listarTodos() {
        return repository.findByTutorVeterinarioId(veterinarioLogado.get().getId());
    }

    public Pet atualizar(UUID id, Pet pet) {
        Pet pet1 = findById(id);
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
        tutorService.findById(id);
        return repository.findByTutorId(id);
    }

    // so encontra pets de tutores do veterinario logado
    public Pet findById(UUID id) {
        return repository.findByIdAndTutorVeterinarioId(id, veterinarioLogado.get().getId())
                .orElseThrow(() -> new RegistroNaoEncontradoException("pet nao encontrado pelo id"));
    }

    public List<Pet> pesquisar(String raca, String nome) {
        // filtro vazio ("") casa com qualquer valor
        return repository.findByTutorVeterinarioIdAndRacaContainingIgnoreCaseAndNomeContainingIgnoreCase(
                veterinarioLogado.get().getId(),
                raca == null ? "" : raca,
                nome == null ? "" : nome);
    }

}
