package veterinario.api.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import veterinario.api.entity.Prontuario;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProntuarioRepository extends JpaRepository<Prontuario, UUID> {

    List<Prontuario> findByPetId(UUID petId);

    Page<Prontuario> findByVeterinarioId(UUID uuid, Pageable pg);

    Optional<Prontuario> findByIdAndVeterinarioId(UUID id, UUID veterinarioId);
    boolean existsByPetId(UUID petId);
    boolean existsByVeterinarioId(UUID veterinarioId);
}
