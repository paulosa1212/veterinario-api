package veterinario.api.controller.dtos;

import veterinario.api.enuns.Hidratacao;
import veterinario.api.enuns.Mucosas;
import veterinario.api.enuns.TipoAtendimento;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record ProntuarioResponseDTO(
        UUID id,
        UUID petId,
        UUID veterinarioId,
        LocalDate dataAtendimento,
        TipoAtendimento tipoAtendimento,
        String queixaPrincipal,
        String anamnese,
        String medicamentoEmUso,
        String alimentacao,
        BigDecimal peso,
        BigDecimal temperatura,
        Integer frequenciaCardiaca,
        Integer frequenciaRespiratoria,
        Integer tpc,
        Mucosas mucosas,
        Hidratacao hidratacao,
        Integer escoreCorporal,
        String exameFisicoObservacoes,
        String diagnosticoPresuntivo,
        String diagnosticoDefinitivo,
        String examesSolicitados,
        String prescricao,
        String orientacaoTutor,
        LocalDate dataCadastro
) {
}
