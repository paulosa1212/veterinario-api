package veterinario.api.controller.dtos;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public record UserDTOEntrda(
        @NotBlank @Size(min = 3, max = 50)String login,
        @NotBlank @Size(min = 8, max = 100) String password,
        @NotNull(message = "dados do veterinario obrigatorios") @Valid VeterinarioDTO veterinario
) {
}
