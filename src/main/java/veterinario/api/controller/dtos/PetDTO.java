package veterinario.api.controller.dtos;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.util.UUID;

public record PetDTO(
        @NotBlank(message = "nome obrigatrorio") String nome,
        String corPelagem,
        @Digits(integer = 3, fraction = 3) @Positive(message = " peso deve ser positivo") @NotNull(message = "peso obrigatorio") BigDecimal peso,
        @NotNull(message = "o pet deve ter um tutor") UUID tutorId

) {
}
