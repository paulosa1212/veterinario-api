package veterinario.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import veterinario.api.entity.Pet;

import java.util.UUID;

public interface PetRepository extends JpaRepository<Pet, UUID> {

    boolean existsByTutorId(UUID tutorId);
}
