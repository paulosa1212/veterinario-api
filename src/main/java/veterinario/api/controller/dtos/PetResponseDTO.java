package veterinario.api.controller.dtos;

import veterinario.api.enuns.Especie;
import veterinario.api.enuns.Sexo;

import java.math.BigDecimal;
import java.util.UUID;

public record PetResponseDTO(
        UUID id,
        String nome,
        Especie especie,
        String raca,
        Sexo sexo,
        String dataNascimento,
        String castrado,
        String corPelagem,
        BigDecimal peso,
        UUID tutorId
) {
}
