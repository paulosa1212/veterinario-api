package veterinario.api.controller.dtos;

import jakarta.validation.constraints.*;
import veterinario.api.enuns.Hidratacao;
import veterinario.api.enuns.Mucosas;
import veterinario.api.enuns.TipoAtendimento;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record ProntuarioDTO(
        @NotNull(message = "o prontuario deve ter um pet") UUID petId,
        @NotNull(message = "o prontuario deve ter um veterinario") UUID veterinarioId,
        @NotNull(message = "campo obrigatorio") @PastOrPresent LocalDate dataAtendimento,
        @NotNull(message = "campo obrigatorio") TipoAtendimento tipoAtendimento,
        @NotBlank(message = "campo obrigatorio") @Size(max = 255) String queixaPrincipal,
        @NotBlank(message = "campo obrigatorio") String anamnese,
        @Size(max = 255) String medicamentoEmUso,
        @Size(max = 255) String alimentacao,
        @NotNull(message = "peso obrigatorio") @Digits(integer = 3, fraction = 3) @Positive BigDecimal peso,
        @Digits(integer = 2, fraction = 1) @DecimalMin("10.0") @DecimalMax("45.0") BigDecimal temperatura,
        @NotNull(message = "campo obrigatorio") @Min(1) @Max(1000) Integer frequenciaCardiaca,
        @NotNull(message = "campo obrigatorio") @Min(1) @Max(300) Integer frequenciaRespiratoria,
        @Min(0) @Max(10) Integer tpc,
        Mucosas mucosas,
        Hidratacao hidratacao,
        @Min(1) @Max(9) Integer escoreCorporal,
        String exameFisicoObservacoes,
        @Size(max = 500) String diagnosticoPresuntivo,
        @Size(max = 500) String diagnosticoDefinitivo,
        String examesSolicitados,
        String prescricao,
        String orientacaoTutor
) {
}
