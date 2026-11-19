package veterinario.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import veterinario.api.entity.Pet;
import veterinario.api.entity.Tutor;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PetRepository extends JpaRepository<Pet, UUID> {

    boolean existsByTutorId(UUID tutorId);

    List<Pet> findByTutorId(UUID id);

    List<Pet> findByTutorVeterinarioId(UUID veterinarioId);

    Optional<Pet> findByIdAndTutorVeterinarioId(UUID id, UUID veterinarioId);

    List<Pet> findByTutorVeterinarioIdAndRacaContainingIgnoreCaseAndNomeContainingIgnoreCase(UUID veterinarioId, String raca, String nome);
}
