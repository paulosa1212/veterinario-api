package veterinario.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import veterinario.api.entity.Veterinario;

import java.util.UUID;

public interface VeterinarioRepository extends JpaRepository<Veterinario, UUID> {
}
