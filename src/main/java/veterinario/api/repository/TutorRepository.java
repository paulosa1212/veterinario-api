package veterinario.api.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import veterinario.api.entity.Tutor;

import java.util.UUID;

public interface TutorRepository extends JpaRepository<Tutor, UUID> {

    Page<Tutor> findByNomeContainingIgnoreCase(String nome, Pageable pg);
}
