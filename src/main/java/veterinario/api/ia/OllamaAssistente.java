package veterinario.api.ia;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import veterinario.api.controller.dtos.SugestaoDiagnosticoDTO;
import veterinario.api.exceptions.IAIndisponivelException;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@Component
@ConditionalOnProperty(name = "ia.provedor", havingValue = "ollama")
public class OllamaAssistente implements AssistenteDiagnostico {

    // formato obrigatorio da resposta: o Ollama obriga o modelo a devolver um JSON exatamente assim
    private static final String FORMATO_RESPOSTA = """
            {
              "type": "object",
              "properties": {
                "diagnosticos": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "doenca": { "type": "string" },
                      "probabilidade": { "type": "string", "enum": ["ALTA", "MEDIA", "BAIXA"] },
                      "justificativa": { "type": "string" }
                    },
                    "required": ["doenca", "probabilidade", "justificativa"]
                  }
                },
                "examesRecomendados": { "type": "array", "items": { "type": "string" } },
                "sinaisDeAlerta": { "type": "array", "items": { "type": "string" } },
                "observacoes": { "type": "string" }
              },
              "required": ["diagnosticos", "examesRecomendados", "sinaisDeAlerta", "observacoes"]
            }
            """;

    private final RestClient restClient;
    private final JsonMapper jsonMapper;
    private final String modelo;
    private final JsonNode formato;

    public OllamaAssistente(JsonMapper jsonMapper,
                            @Value("${ia.ollama.url}") String url,
                            @Value("${ia.ollama.modelo}") String modelo) {
        // modelo local pode demorar alguns minutos para responder
        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(5));
        requestFactory.setReadTimeout(Duration.ofMinutes(5));

        this.restClient = RestClient.builder()
                .baseUrl(url)
                .requestFactory(requestFactory)
                .build();
        this.jsonMapper = jsonMapper;
        this.modelo = modelo;
        this.formato = jsonMapper.readTree(FORMATO_RESPOSTA);
    }

    @Override
    public SugestaoDiagnosticoDTO sugerir(String instrucoes, String dadosClinicos) {
        var requisicao = new OllamaRequest(
                modelo,
                List.of(new Mensagem("system", instrucoes), new Mensagem("user", dadosClinicos)),
                formato,
                false,
                false,
                Map.of("temperature", 0));

        try {
            OllamaResponse resposta = restClient.post()
                    .uri("/api/chat")
                    .body(requisicao)
                    .retrieve()
                    .body(OllamaResponse.class);

            if (resposta == null || resposta.message() == null) {
                throw new IAIndisponivelException("a IA nao retornou resposta");
            }
            return jsonMapper.readValue(resposta.message().content(), SugestaoDiagnosticoDTO.class);
        } catch (RestClientException e) {
            throw new IAIndisponivelException("servico de IA indisponivel, verifique se o Ollama esta rodando");
        } catch (JacksonException e) {
            throw new IAIndisponivelException("a IA retornou uma resposta em formato invalido, tente novamente");
        }
    }

    private record Mensagem(String role, String content) {
    }

    private record OllamaRequest(String model, List<Mensagem> messages, JsonNode format,
                                 boolean stream, boolean think, Map<String, Object> options) {
    }

    private record OllamaResponse(Mensagem message) {
    }
}
