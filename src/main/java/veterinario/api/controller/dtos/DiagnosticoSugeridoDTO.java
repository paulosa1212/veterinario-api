package veterinario.api.controller.dtos;

public record DiagnosticoSugeridoDTO(
        String doenca,
        String probabilidade,
        String justificativa
) {
}
