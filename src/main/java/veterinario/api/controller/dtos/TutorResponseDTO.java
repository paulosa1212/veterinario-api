package veterinario.api.controller.dtos;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record TutorResponseDTO(
        UUID id,
        String nome,
        List<String> telefone,
        EnderecoDTO endereco,
        LocalDate dataCadastro
) {
}
