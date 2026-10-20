package veterinario.api.controller.dtos;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record VeterinarioResponseDTO(
        UUID id,
        String nome,
        String crmvt,
        String cpf,
        LocalDate dataNascimento,
        String especializacao,
        LocalDateTime dataCadastro
) {
}
