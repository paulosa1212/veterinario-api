package veterinario.api.ia;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import veterinario.api.controller.dtos.SugestaoDiagnosticoDTO;
import veterinario.api.exceptions.IAIndisponivelException;

@Component
@ConditionalOnProperty(name = "ia.provedor", havingValue = "gemini")
public class GeminiAssistente implements AssistenteDiagnostico {

    private final ChatClient chatClient;

    // o Spring AI cria o ChatClient.Builder ja apontando para o Gemini configurado em spring.ai.google.genai
    public GeminiAssistente(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @Override
    public SugestaoDiagnosticoDTO sugerir(String instrucoes, String dadosClinicos) {
        SugestaoDiagnosticoDTO sugestao;
        try {
            sugestao = chatClient.prompt()
                    .system(instrucoes)
                    .user(dadosClinicos)
                    .call()
                    // gera o JSON Schema a partir do DTO, envia ao Gemini e converte a resposta
                    .entity(SugestaoDiagnosticoDTO.class, spec -> spec.useProviderStructuredOutput());
        } catch (RuntimeException e) {
            // o Spring AI embrulha os erros do Gemini (rede, chave invalida, cota) em RuntimeException
            throw new IAIndisponivelException("servico de IA indisponivel, tente novamente");
        }
        if (sugestao == null) {
            throw new IAIndisponivelException("a IA nao retornou resposta");
        }
        return sugestao;
    }
}
