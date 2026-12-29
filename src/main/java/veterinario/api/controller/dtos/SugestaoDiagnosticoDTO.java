package veterinario.api.controller.dtos;

import java.util.List;

public record SugestaoDiagnosticoDTO(
        List<DiagnosticoSugeridoDTO> diagnosticos,
        List<String> examesRecomendados,
        List<String> sinaisDeAlerta,
        String observacoes
) {
}
