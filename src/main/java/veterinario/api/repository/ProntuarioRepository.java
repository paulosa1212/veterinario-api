package veterinario.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import veterinario.api.entity.Prontuario;

import java.util.List;
import java.util.UUID;

public interface ProntuarioRepository extends JpaRepository<Prontuario, UUID> {

    List<Prontuario> findByPetId(UUID petId);
}
