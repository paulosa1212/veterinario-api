package veterinario.api.ia;

import veterinario.api.controller.dtos.SugestaoDiagnosticoDTO;

// cada IA (Ollama, Claude...) implementa esta interface; a escolhida fica em ia.provedor no application.yaml
public interface AssistenteDiagnostico {

    SugestaoDiagnosticoDTO sugerir(String instrucoes, String dadosClinicos);
}
