package veterinario.api.repository;

import org.springframework.boot.data.autoconfigure.web.DataWebProperties;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import veterinario.api.entity.Veterinario;

import java.util.Optional;
import java.util.UUID;

public interface VeterinarioRepository extends JpaRepository<Veterinario, UUID> {

    Page<Veterinario>findByNomeContainingIgnoreCase(String nome, Pageable pg);

    Optional<Veterinario> findByCpf(String cpf);
    Optional<Veterinario>findByCrmvt(String crmvt);

    Optional<Veterinario> findByUserLogin(String login);
}
