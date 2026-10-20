package veterinario.api.controller.dtos;

import jakarta.validation.constraints.*;
import veterinario.api.enuns.Especie;
import veterinario.api.enuns.Sexo;

import java.math.BigDecimal;
import java.util.UUID;

public record PetDTO(
        @NotNull(message = "campo obrigatorio") Especie especie,
        @NotBlank(message = "campo obrigatorio") String raca,
        @NotNull(message = "campo obrigatorio") Sexo sexo,
        @NotBlank(message = "campo obrigatorio") String dataNascimento,
        @NotBlank(message = "campo obrigatorio") String castrado,
        @NotBlank(message = "nome obrigatrorio") String nome,
        String corPelagem,
        @Digits(integer = 3, fraction = 3) @Positive(message = " peso deve ser positivo") @NotNull(message = "peso obrigatorio") BigDecimal peso,
        @NotNull(message = "o pet deve ter um tutor") UUID tutorId

) {
}
