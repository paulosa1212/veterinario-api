package veterinario.api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import veterinario.api.controller.dtos.SugestaoDiagnosticoDTO;
import veterinario.api.entity.Pet;
import veterinario.api.entity.Prontuario;
import veterinario.api.ia.AssistenteDiagnostico;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DiagnosticoIAService {

    private static final String INSTRUCOES = """
            Você é um assistente de apoio à decisão clínica para médicos veterinários.
            Analise o prontuário e sugira diagnósticos diferenciais, do mais provável para o menos provável.
            Baseie-se apenas nos dados do prontuário e leve em conta espécie, raça, idade e peso.
            Para cada diagnóstico, explique na justificativa quais achados apoiam ou enfraquecem a hipótese.
            Se faltar alguma informação importante para diferenciar as hipóteses, diga isso em observacoes.
            Suas sugestões serão revisadas por um médico veterinário antes de qualquer decisão.
            Responda em português do Brasil.
            """;

    private final ProntuarioService prontuarioService;
    private final PetService petService;
    private final AssistenteDiagnostico assistente;

    public SugestaoDiagnosticoDTO sugerir(UUID prontuarioId) {
        Prontuario prontuario = prontuarioService.findById(prontuarioId);
        Pet pet = petService.findById(prontuario.getPet().getId());

        return assistente.sugerir(INSTRUCOES, montarTexto(prontuario, pet));
    }

    // so dados clinicos: nada do tutor (nome, telefone, endereco) vai para a IA
    private String montarTexto(Prontuario p, Pet pet) {
        return """
                PACIENTE
                Espécie: %s | Raça: %s | Sexo: %s | Castrado: %s | Nascimento: %s

                ATENDIMENTO (%s em %s)
                Queixa principal: %s
                Anamnese: %s
                Medicamentos em uso: %s
                Alimentação: %s

                EXAME FÍSICO
                Peso: %s kg | Temperatura: %s °C | FC: %s bpm | FR: %s mpm | TPC: %s s
                Mucosas: %s | Hidratação: %s | Escore corporal: %s/9
                Observações: %s

                Exames já solicitados: %s
                """.formatted(
                valor(pet.getEspecie()), valor(pet.getRaca()), valor(pet.getSexo()),
                valor(pet.getCastrado()), valor(pet.getDataNascimento()),
                valor(p.getTipoAtendimento()), valor(p.getDataAtendimento()),
                valor(p.getQueixaPrincipal()), valor(p.getAnamnese()),
                valor(p.getMedicamentoEmUso()), valor(p.getAlimentacao()),
                valor(p.getPeso()), valor(p.getTemperatura()), valor(p.getFrequenciaCardiaca()),
                valor(p.getFrequenciaRespiratoria()), valor(p.getTpc()),
                valor(p.getMucosas()), valor(p.getHidratacao()), valor(p.getEscoreCorporal()),
                valor(p.getExameFisicoObservacoes()), valor(p.getExamesSolicitados()));
    }

    private String valor(Object campo) {
        return campo == null ? "não informado" : campo.toString();
    }
}
