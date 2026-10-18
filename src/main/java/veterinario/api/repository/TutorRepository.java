package veterinario.api.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import veterinario.api.entity.Tutor;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface TutorRepository extends JpaRepository<Tutor, UUID> {

    Page<Tutor> findByNomeContainingIgnoreCase(String nome, Pageable pg);

    List<Tutor>findByDataCadastro(LocalDate dataCadastro);
}
