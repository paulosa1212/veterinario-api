package veterinario.api.controller.dtos;

public record DiagnosticoSugeridoDTO(
        String doenca,
        Probabilidade probabilidade,
        String justificativa
) {
    // o JSON Schema e gerado a partir do DTO, entao o enum limita a resposta da IA a estes valores
    public enum Probabilidade { ALTA, MEDIA, BAIXA }
}
