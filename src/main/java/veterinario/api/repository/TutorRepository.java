package veterinario.api.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import veterinario.api.entity.Tutor;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TutorRepository extends JpaRepository<Tutor, UUID> {

    List<Tutor> findByVeterinarioId(UUID veterinarioId);

    Optional<Tutor> findByIdAndVeterinarioId(UUID id, UUID veterinarioId);

    Page<Tutor> findByVeterinarioIdAndNomeContainingIgnoreCase(UUID veterinarioId, String nome, Pageable pg);

    List<Tutor> findByVeterinarioIdAndDataCadastro(UUID veterinarioId, LocalDate dataCadastro);

    boolean existsByVeterinarioId(UUID veterinarioId);
}
