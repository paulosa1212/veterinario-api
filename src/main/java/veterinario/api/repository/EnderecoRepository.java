package veterinario.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import veterinario.api.entity.Endereco;

import java.util.UUID;

public interface EnderecoRepository extends JpaRepository<Endereco, UUID> {
}
